"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const statusLabels = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  cancelled: "Cancelled",
};

export default function OrdersManager() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrders() {
    setLoading(true);

    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("id", { ascending: false })
      .limit(100);

    if (error) {
      setError("Could not load the orders. Please refresh the page.");
    } else {
      setError("");
      setOrders(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const paidTotal = orders
    .filter((order) => order.status === "paid")
    .reduce((sum, order) => sum + order.total, 0);

  function formatDate(value) {
    return new Date(value).toLocaleString("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Nairobi",
    });
  }

  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl tracking-[-0.03em]">
            Orders ({orders.length})
          </h2>
          <p className="mt-1 font-mono text-xs text-silver-veil">
            Paid so far: KSh {paidTotal}
          </p>
        </div>
        <button
          onClick={loadOrders}
          className="font-mono text-xs uppercase text-silver-veil"
        >
          Refresh
        </button>
      </div>

      {loading && (
        <p className="font-mono text-sm text-silver-veil">Loading...</p>
      )}
      {error && <p className="font-mono text-sm">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <p className="font-mono text-sm text-silver-veil">No orders yet.</p>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="overflow-x-auto rounded-lg bg-bone">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-silver-veil/40 font-mono text-xs uppercase text-silver-veil">
                <th className="px-4 py-3 font-normal">Order</th>
                <th className="px-4 py-3 font-normal">Date</th>
                <th className="px-4 py-3 font-normal">Customer</th>
                <th className="px-4 py-3 font-normal">Items</th>
                <th className="px-4 py-3 font-normal">Total (KSh)</th>
                <th className="px-4 py-3 font-normal">Status</th>
                <th className="px-4 py-3 font-normal">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-silver-veil/20 align-top last:border-b-0"
                >
                  <td className="px-4 py-3 font-mono text-xs">{order.id}</td>
                  <td className="px-4 py-3 text-xs">
                    {formatDate(order.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <p>{order.customer_name}</p>
                    <p className="font-mono text-xs text-silver-veil">
                      {order.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs leading-relaxed">
                    {order.order_items.map((item) => (
                      <p key={item.id}>
                        {item.name} × {item.quantity}
                      </p>
                    ))}
                  </td>
                  <td className="px-4 py-3 font-mono">{order.total}</td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs uppercase">
                      {statusLabels[order.status] || order.status}
                    </p>
                    {order.status !== "paid" && order.mpesa_result && (
                      <p className="mt-1 text-xs text-silver-veil">
                        {order.mpesa_result}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {order.mpesa_receipt || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}