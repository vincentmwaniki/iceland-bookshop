"use client";

import { useState } from "react";
import AddButton from "./AddButton";

const lightTones = ["#aeaeae", "#a6b8d1"];

export default function ShelfBook({ product, align }) {
  const [open, setOpen] = useState(false);

  const textColor = lightTones.includes(product.tone) ? "#0f111a" : "#ffffff";

  // Keeps the card inside the page for books at the left and right ends
  const cardPosition =
    align === "left"
      ? "left-0"
      : align === "right"
      ? "right-0"
      : "left-1/2 -translate-x-1/2";

  return (
    <div
      className="relative mx-auto w-full max-w-[150px]"
      style={{ zIndex: open ? 30 : 1 }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={product.name}
        onPointerDown={(event) => {
          // On a phone, tapping a book opens or closes its card
          if (event.pointerType === "touch") setOpen((current) => !current);
        }}
        className="book relative block w-full overflow-hidden rounded-t-sm text-left"
        style={{
          aspectRatio: "2 / 3",
          backgroundColor: product.tone,
          color: textColor,
          boxShadow: "4px 0 10px rgba(0,0,0,0.35)",
        }}
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="block break-words p-3 font-mono text-xs uppercase leading-snug">
            {product.name}
          </span>
        )}
        <span className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/30 to-transparent" />
      </button>

      {open && (
        <div className={"absolute top-full z-40 w-52 pt-3 " + cardPosition}>
          <div className="rounded-lg bg-bone p-4 text-vault-ink shadow-lg">
            <p className="text-sm leading-snug">{product.name}</p>
            <p className="mt-1 font-mono text-sm text-silver-veil">
              KSh {product.price}
            </p>
            {product.in_stock ? (
              <AddButton product={product} isDark={false} />
            ) : (
              <p className="mt-3 font-mono text-xs uppercase">Out of stock</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}