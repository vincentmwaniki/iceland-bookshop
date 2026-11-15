"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

// Turns "Calculators & Maths Sets" into "calculators-maths-sets"
function makeSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AddCategoryForm({ categories, onAdded }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const cleanName = name.trim();
    const slug = makeSlug(cleanName);

    if (!cleanName) {
      setMessage("Please type the category name.");
      return;
    }
    if (!slug) {
      setMessage("Please use letters or numbers in the name.");
      return;
    }
    if (categories.some((c) => c.slug === slug)) {
      setMessage("A category with that name already exists.");
      return;
    }

    // The new shelf goes at the bottom, after the last one
    const lastPosition = categories.reduce(
      (highest, c) => Math.max(highest, c.position),
      0
    );

    setBusy(true);

    const { data, error } = await supabase
      .from("categories")
      .insert({ slug: slug, name: cleanName, position: lastPosition + 1 })
      .select();

    setBusy(false);

    if (error) {
      setMessage("Could not add the category: " + error.message);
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
    setMessage("Category added. It now has its own shelf on the shop page.");
    onAdded();
  }

  const inputClass =
    "w-full rounded-lg border border-silver-veil bg-bone px-3 py-2 text-sm outline-none focus:border-vault-ink";

  return (
    <form onSubmit={handleSubmit} className="mb-10 rounded-lg bg-bone p-6">
      <h2 className="mb-5 font-display text-2xl tracking-[-0.03em]">
        Add a category
      </h2>

      <label className="mb-1 block font-mono text-xs uppercase text-silver-veil">
        Category name
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-full max-w-[420px]">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="For example: Calculators"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-3 rounded-lg border border-vault-ink px-4 py-2 font-mono text-xs uppercase"
        >
          {busy ? "Adding..." : "Add category"}
          <span className="blue-mark" />
        </button>

        {message && <p className="font-mono text-sm">{message}</p>}
      </div>
    </form>
  );
}