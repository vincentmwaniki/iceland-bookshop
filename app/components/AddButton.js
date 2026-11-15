"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

export default function AddButton({ product, isDark }) {
  const { items, addItem } = useCart();
  const [added, setAdded] = useState(false);

  const inCart = items.find((item) => item.id === product.id);

  function handleClick() {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <>
      <button
        onClick={handleClick}
        className={
          isDark
            ? "mt-3 inline-flex w-full items-center justify-between rounded-lg border border-bone px-3 py-2 font-mono text-xs uppercase"
            : "mt-3 inline-flex w-full items-center justify-between rounded-lg border border-vault-ink px-3 py-2 font-mono text-xs uppercase"
        }
      >
        {added ? "Added" : "Add"}
        <span className="blue-mark" />
      </button>

      {inCart && (
        <p className="mt-2 font-mono text-xs text-silver-veil">
          In cart: {inCart.quantity}
        </p>
      )}
    </>
  );
}