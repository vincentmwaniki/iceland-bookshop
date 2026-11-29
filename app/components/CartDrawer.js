"use client";

import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

export default function CartDrawer({ open, onClose }) {
  const { items, total, changeQuantity, removeItem, clearCart } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // After placing an order: { orderId, total, ref, status, receipt, timedOut }
  const [order, setOrder] = useState(null);

  // While the payment is pending, ask the server every 3 seconds
  useEffect(() => {
    if (!order || order.status !== "pending" || order.timedOut) return;

    let stopped = false;
    const startedAt = Date.now();

    async function check() {
      try {
        const response = await fetch(
          "/api/order-status?ref=" + encodeURIComponent(order.ref),
          { cache: "no-store" }
        );
        if (!response.ok) return;
        const result = await response.json();
        if (stopped || result.status === "pending") return;

        if (result.status === "paid") clearCart();
        setOrder((current) => ({
          ...current,
          status: result.status,
          receipt: result.receipt,
        }));
      } catch (err) {
        // a short network problem: we simply ask again in 3 seconds
      }
    }

    const timer = setInterval(() => {
      if (Date.now() - startedAt > 120000) {
        setOrder((current) => ({ ...current, timedOut: true }));
        return;
      }
      check();
    }, 3000);

    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [order?.ref, order?.status, order?.timedOut]);

  function handleClose() {
    setError("");
    if (order && order.status !== "pending") setOrder(null);
    onClose();
  }

  async function placeOrder(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          phone: phone,
          items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Something went wrong. Please try again.");
      } else {
        setOrder({
          orderId: result.orderId,
          total: result.total,
          ref: result.checkoutRequestId,
          status: "pending",
          receipt: null,
          timedOut: false,
        });
      }
    } catch (err) {
      setError("Could not reach the shop. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-silver-veil bg-bone px-3 py-2 text-sm outline-none focus:border-vault-ink";
  const buttonClass =
    "mt-6 inline-flex items-center gap-3 rounded-lg border border-vault-ink px-4 py-2 font-mono text-xs uppercase";

  return (
    <>
      {/* dark background behind the panel; click it to close */}
      <div
        onClick={handleClose}
        className={
          open
            ? "fixed inset-0 z-[60] bg-black/50 opacity-100 transition-opacity"
            : "pointer-events-none fixed inset-0 z-[60] bg-black/50 opacity-0 transition-opacity"
        }
      />

      {/* the cart panel */}
      <aside
        className={
          open
            ? "fixed right-0 top-0 z-[70] flex h-full w-full max-w-[420px] translate-x-0 flex-col bg-bone text-vault-ink transition-transform duration-300"
            : "fixed right-0 top-0 z-[70] flex h-full w-full max-w-[420px] translate-x-full flex-col bg-bone text-vault-ink transition-transform duration-300"
        }
      >
        <div className="flex items-center justify-between border-b border-silver-veil/40 px-6 py-4">
          <h2 className="font-display text-2xl tracking-[-0.03em]">Your cart</h2>
          <button
            onClick={handleClose}
            className="font-mono text-sm uppercase tracking-wide"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {order ? (
            <div className="py-10">
              {order.status === "pending" && !order.timedOut && (
                <>
                  <h3 className="font-display text-3xl tracking-[-0.03em]">
                    Check your phone
                  </h3>
                  <p className="mt-4 text-sm">
                    Enter your M-Pesa PIN to pay KSh {order.total}. This page
                    updates by itself when the payment arrives.
                  </p>
                  <p className="mt-4 font-mono text-xs text-silver-veil">
                    Order number: {order.orderId}
                  </p>
                </>
              )}

              {order.status === "pending" && order.timedOut && (
                <>
                  <h3 className="font-display text-3xl tracking-[-0.03em]">
                    Still waiting
                  </h3>
                  <p className="mt-4 text-sm">
                    We have not received your payment yet. If M-Pesa took the
                    money, please contact the shop and quote order number{" "}
                    {order.orderId}.
                  </p>
                  <button
                    onClick={() =>
                      setOrder((current) => ({ ...current, timedOut: false }))
                    }
                    className={buttonClass}
                  >
                    Keep waiting
                  </button>
                  <button
                    onClick={() => setOrder(null)}
                    className="mt-4 block font-mono text-xs uppercase text-silver-veil"
                  >
                    Start again
                  </button>
                </>
              )}

              {order.status === "paid" && (
                <>
                  <h3 className="font-display text-3xl tracking-[-0.03em]">
                    Payment received
                  </h3>
                  <p className="mt-4 text-sm">Thank you for your order.</p>
                  <p className="mt-4 font-mono text-xs">
                    Order number: {order.orderId}
                  </p>
                  {order.receipt && (
                    <p className="mt-1 font-mono text-xs">
                      M-Pesa receipt: {order.receipt}
                    </p>
                  )}
                  <button onClick={handleClose} className={buttonClass}>
                    Close
                    <span className="blue-mark" />
                  </button>
                </>
              )}

              {(order.status === "failed" || order.status === "cancelled") && (
                <>
                  <h3 className="font-display text-3xl tracking-[-0.03em]">
                    {order.status === "cancelled"
                      ? "Payment cancelled"
                      : "Payment failed"}
                  </h3>
                  <p className="mt-4 text-sm">
                    No money was taken. Your cart is still here, so you can try
                    again.
                  </p>
                  <button onClick={() => setOrder(null)} className={buttonClass}>
                    Try again
                    <span className="blue-mark" />
                  </button>
                </>
              )}
            </div>
          ) : items.length === 0 ? (
            <p className="py-10 font-mono text-sm text-silver-veil">
              Your cart is empty.
            </p>
          ) : (
            <ul>
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-4 border-b border-silver-veil/40 py-4"
                >
                  <div className="h-20 w-14 shrink-0 overflow-hidden rounded-sm bg-ash-mist">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="text-sm leading-snug">{item.name}</p>
                    <p className="mt-1 font-mono text-xs text-silver-veil">
                      KSh {item.price}
                    </p>

                    <div className="mt-3 flex items-center gap-3">
                      <button
                        onClick={() => changeQuantity(item.id, -1)}
                        className="h-8 w-8 rounded-lg border border-vault-ink"
                      >
                        -
                      </button>
                      <span className="font-mono text-sm">{item.quantity}</span>
                      <button
                        onClick={() => changeQuantity(item.id, 1)}
                        className="h-8 w-8 rounded-lg border border-vault-ink"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="ml-auto font-mono text-xs uppercase text-silver-veil"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!order && items.length > 0 && (
          <form
            onSubmit={placeOrder}
            className="border-t border-silver-veil/40 px-6 py-5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm uppercase tracking-wide">
                Total
              </span>
              <span className="font-display text-2xl">KSh {total}</span>
            </div>

            <div className="mt-4 space-y-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="M-Pesa number, like 0712345678"
                inputMode="tel"
                className={inputClass}
              />
            </div>

            {error && <p className="mt-3 font-mono text-xs">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="mt-4 inline-flex w-full items-center justify-between rounded-lg bg-vault-ink px-4 py-3 text-sm uppercase tracking-wide text-bone"
            >
              {busy ? "Sending request..." : "Pay with M-Pesa"}
              <span className="blue-mark" />
            </button>
            <p className="mt-2 font-mono text-xs text-silver-veil">
              You will get an M-Pesa prompt on this number.
            </p>

            <button
              type="button"
              onClick={clearCart}
              className="mt-4 font-mono text-xs uppercase text-silver-veil"
            >
              Empty cart
            </button>
          </form>
        )}
      </aside>
    </>
  );
}