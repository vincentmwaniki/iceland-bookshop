"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import CartDrawer from "./CartDrawer";
import SearchBox from "./SearchBox";

const tabClass =
  "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm hover:bg-[#efe1c8]";

export default function Header({ categories = [] }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-50 border-b"
      style={{ background: "#f7f1e8", borderColor: "#e3d6bf" }}
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3">
        <a
          href="/"
          className="font-display text-xl"
          style={{ color: "#2b2144" }}
        >
          Iceland Bookshop
        </a>

        {/* the category tabs, on a computer */}
        <nav className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex">
          {categories.map((category) => (
            <a
              key={category.slug}
              href={"#category-" + category.slug}
              className={tabClass}
              style={{ color: "#2b2144" }}
            >
              {category.name}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <SearchBox categories={categories} variant="icon" />
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-sm uppercase tracking-wide"
            style={{ background: "#d4a85e", color: "#2b2144" }}
          >
            Cart (<span key={count} className="cart-count">{count}</span>)
          </button>
        </div>
      </div>

      {/* the category tabs, on a phone: a row you can swipe sideways */}
      <nav className="flex gap-2 overflow-x-auto px-6 pb-3 lg:hidden">
        {categories.map((category) => (
          <a
            key={category.slug}
            href={"#category-" + category.slug}
            className={tabClass + " border"}
            style={{ color: "#2b2144", borderColor: "#e3d6bf" }}
          >
            {category.name}
          </a>
        ))}
      </nav>

      <CartDrawer open={open} onClose={() => setOpen(false)} />
    </header>
  );
}