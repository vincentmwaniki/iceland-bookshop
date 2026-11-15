"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import CartDrawer from "./CartDrawer";

export default function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-silver-veil/40 bg-bone">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-4">
        <a href="/" className="font-display text-xl text-vault-ink">
          Iceland Bookshop
        </a>

        <nav className="flex items-center gap-6">
          <a
            href="#shelves"
            className="hidden font-mono text-sm uppercase tracking-wide text-vault-ink sm:inline"
          >
            Shelves
          </a>
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-vault-ink px-4 py-2 font-mono text-sm uppercase tracking-wide text-vault-ink"
          >
            Cart ({count})
            <span className="blue-mark" />
          </button>
        </nav>
      </div>

      <CartDrawer open={open} onClose={() => setOpen(false)} />
    </header>
  );
}