"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "../lib/supabase";
import { useCart } from "./CartProvider";

export default function SearchBox({ categories = [], variant = "hero" }) {
  const { addItem } = useCart();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [justAdded, setJustAdded] = useState(null);
  const inputRef = useRef(null);

  // Remove characters that could confuse the search
  const cleanTerm = term.replace(/[%_,()\\]/g, " ").trim();

  // Put the cursor in the box when the panel opens, and stop the page behind it scrolling
  useEffect(() => {
    if (!open) return;
    if (inputRef.current) inputRef.current.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Close with the Escape key
  useEffect(() => {
    if (!open) return;
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Search a moment after the person stops typing
  useEffect(() => {
    if (cleanTerm.length < 2) {
      setResults([]);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .ilike("name", "%" + cleanTerm + "%")
        .order("name")
        .limit(12);

      if (cancelled) return;

      if (error) {
        setError("Search is not working right now. Please try again.");
        setResults([]);
      } else {
        setError("");
        setResults(data);
      }
      setLoading(false);
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cleanTerm]);

  const matchedCategories =
    cleanTerm.length >= 2
      ? categories.filter((c) =>
          c.name.toLowerCase().includes(cleanTerm.toLowerCase())
        )
      : [];

  function categoryName(slug) {
    const found = categories.find((c) => c.slug === slug);
    return found ? found.name : slug;
  }

  function close() {
    setOpen(false);
  }

  function handleAdd(product) {
    addItem(product);
    setJustAdded(product.id);
    setTimeout(() => setJustAdded(null), 1200);
  }

  const magnifier = (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );

  return (
    <>
      {variant === "hero" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full items-center gap-3 rounded-full px-5 py-3 text-left text-sm"
          style={{ background: "rgba(255,246,230,0.95)", color: "#6b5a7a" }}
        >
          {magnifier}
          Search books, pens or a category
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full"
          style={{ color: "#2b2144" }}
        >
          {magnifier}
        </button>
      )}

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[90]"
            role="dialog"
            aria-modal="true"
            aria-label="Search the shop"
          >
            <div className="absolute inset-0 bg-black/60" onClick={close} />

            <div
              className="relative mx-auto mt-16 flex max-h-[80vh] w-[calc(100%-32px)] max-w-[640px] flex-col rounded-2xl shadow-xl"
              style={{ background: "#f7f1e8", color: "#2b2144" }}
            >
              <div
                className="flex items-center gap-3 border-b px-5 py-4"
                style={{ borderColor: "#e3d6bf" }}
              >
                {magnifier}
                <input
                  ref={inputRef}
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Search books, pens or a category"
                  className="min-w-0 flex-1 bg-transparent text-base outline-none"
                />
                <button
                  type="button"
                  onClick={close}
                  className="font-mono text-xs uppercase"
                  style={{ color: "#6b5a7a" }}
                >
                  Close
                </button>
              </div>

              <div className="overflow-y-auto px-5 py-4">
                {cleanTerm.length < 2 && (
                  <p className="text-sm" style={{ color: "#6b5a7a" }}>
                    Type at least 2 letters. You can search for a book, a pen,
                    or a category.
                  </p>
                )}

                {matchedCategories.length > 0 && (
                  <div className="mb-4">
                    <p
                      className="mb-2 font-mono text-xs uppercase"
                      style={{ color: "#6b5a7a" }}
                    >
                      Categories
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {matchedCategories.map((c) => (
                        <a
                          key={c.slug}
                          href={"#category-" + c.slug}
                          onClick={close}
                          className="rounded-full border px-4 py-2 text-sm"
                          style={{ borderColor: "#d4a85e" }}
                        >
                          {c.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {loading && (
                  <p className="text-sm" style={{ color: "#6b5a7a" }}>
                    Searching...
                  </p>
                )}
                {error && <p className="text-sm">{error}</p>}

                {!loading &&
                  !error &&
                  cleanTerm.length >= 2 &&
                  results.length === 0 && (
                    <p className="text-sm" style={{ color: "#6b5a7a" }}>
                      No products found for {cleanTerm}.
                    </p>
                  )}

                {results.length > 0 && (
                  <ul>
                    {results.map((product) => (
                      <li
                        key={product.id}
                        className="flex items-center gap-4 border-b py-3 last:border-b-0"
                        style={{ borderColor: "#e3d6bf" }}
                      >
                        <div
                          className="h-14 w-10 shrink-0 overflow-hidden rounded-sm"
                          style={{ background: product.tone }}
                        >
                          {product.image && (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-snug">{product.name}</p>
                          <p
                            className="mt-1 font-mono text-xs"
                            style={{ color: "#6b5a7a" }}
                          >
                            {categoryName(product.category)} · KSh{" "}
                            {product.price}
                          </p>
                        </div>

                        {product.in_stock ? (
                          <button
                            type="button"
                            onClick={() => handleAdd(product)}
                            className="shrink-0 rounded-full px-4 py-2 font-mono text-xs uppercase"
                            style={{ background: "#d4a85e", color: "#2b2144" }}
                          >
                            {justAdded === product.id ? "Added" : "Add"}
                          </button>
                        ) : (
                          <span className="shrink-0 font-mono text-xs uppercase">
                            Out of stock
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}