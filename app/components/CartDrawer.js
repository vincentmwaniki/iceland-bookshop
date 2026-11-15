"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

export default function CartDrawer({ open, onClose }) {
  const { items, total, changeQuantity, removeItem, clearCart } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  function handleClose() {
    setDone(null);
    setError("");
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
        setDone(result);
        clearCart();
      }
    } catch (err) {
      setError("Could not reach the shop. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-silver-veil bg-bone px-3 py-2 text-sm outline-none focus:border-vault-ink";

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
          {done ? (
            <div className="py-10">
              <h3 className="font-display text-3xl tracking-[-0.03em]">
                Order received
              </h3>
              <p className="mt-4 font-mono text-sm">Order number: {done.orderId}</p>
              <p className="mt-1 font-mono text-sm">Total: KSh {done.total}</p>
              <p className="mt-4 text-sm text-silver-veil">
                Your order is saved. Payment with M-Pesa is connected in the
                next steps.
              </p>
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

        {!done && items.length > 0 && (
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
              {busy ? "Placing order..." : "Place order"}
              <span className="blue-mark" />
            </button>
            <p className="mt-2 font-mono text-xs text-silver-veil">
              Payment is connected in a later step.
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