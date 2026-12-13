"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

export default function AddButton({ product }) {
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
        className="mt-3 inline-flex w-full items-center justify-center rounded-full border px-3 py-2 font-mono text-xs uppercase transition-colors hover:bg-[#d4a85e]"
        style={{ borderColor: "#d4a85e", color: "#2b2144" }}
      >
        {added ? "Added" : "Add"}
      </button>

      {inCart && (
        <p className="mt-2 font-mono text-xs" style={{ color: "#8a7a6a" }}>
          In cart: {inCart.quantity}
        </p>
      )}
    </>
  );
}