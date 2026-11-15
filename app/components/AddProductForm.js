"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function AddProductForm({ categories, onAdded }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [inStock, setInStock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // If nothing was chosen yet, use the first category in the list
  const chosenCategory =
    category || (categories.length > 0 ? categories[0].slug : "");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const priceNumber = Number(price);

    if (!name.trim()) {
      setMessage("Please type the product name.");
      return;
    }
    if (!chosenCategory) {
      setMessage("Please add a category first.");
      return;
    }
    if (!Number.isInteger(priceNumber) || priceNumber < 0) {
      setMessage("The price must be a whole number, like 650.");
      return;
    }

    setBusy(true);

    const { data, error } = await supabase
      .from("products")
      .insert({
        name: name.trim(),
        category: chosenCategory,
        price: priceNumber,
        in_stock: inStock,
      })
      .select();

    setBusy(false);

    if (error) {
      setMessage("Could not add the product: " + error.message);
      return;
    }

    // If the database refused the change quietly, no rows come back
    if (!data || data.length === 0) {
      setMessage(
        "Nothing was saved. Please log out, log in again, and try once more."
      );
      return;
    }

    setName("");
    setPrice("");
    setCategory("");
    setInStock(true);
    setMessage("Product added.");
    onAdded();
  }

  const inputClass =
    "w-full rounded-lg border border-silver-veil bg-bone px-3 py-2 text-sm outline-none focus:border-vault-ink";
  const labelClass =
    "mb-1 block font-mono text-xs uppercase text-silver-veil";

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-10 rounded-lg bg-bone p-6"
    >
      <h2 className="mb-5 font-display text-2xl tracking-[-0.03em]">
        Add a product
      </h2>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className={labelClass}>Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Category</label>
          <select
            value={chosenCategory}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Price (KSh)</label>
          <input
            value={price}
            inputMode="numeric"
            onChange={(e) => setPrice(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
          />
          In stock
        </label>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-3 rounded-lg border border-vault-ink px-4 py-2 font-mono text-xs uppercase"
        >
          {busy ? "Adding..." : "Add product"}
          <span className="blue-mark" />
        </button>

        {message && <p className="font-mono text-sm">{message}</p>}
      </div>
    </form>
  );
}