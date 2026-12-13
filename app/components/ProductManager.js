"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import AddProductForm from "./AddProductForm";
import AddCategoryForm from "./AddCategoryForm";
import { shrinkImage } from "../lib/shrinkImage";
export default function ProductManager() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    in_stock: true,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
    const [uploadingId, setUploadingId] = useState(null);

  async function loadProducts() {
    setLoading(true);

    const [productsResult, categoriesResult] = await Promise.all([
      supabase.from("products").select("*").order("id"),
      supabase
        .from("categories")
        .select("*")
        .order("position")
        .order("created_at"),
    ]);

    if (productsResult.error || categoriesResult.error) {
      setError("Could not load the data. Please refresh the page.");
    } else {
      setError("");
      setProducts(productsResult.data);
      setCategories(categoriesResult.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function categoryName(slug) {
    const found = categories.find((c) => c.slug === slug);
    return found ? found.name : slug;
  }

  function startEdit(product) {
    setMessage("");
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      in_stock: product.in_stock,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setMessage("");
  }

  async function saveEdit() {
    const price = Number(form.price);

    if (!form.name.trim()) {
      setMessage("The name cannot be empty.");
      return;
    }
    if (!Number.isInteger(price) || price < 0) {
      setMessage("The price must be a whole number, like 650.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { data, error } = await supabase
      .from("products")
      .update({
        name: form.name.trim(),
        category: form.category,
        price: price,
        in_stock: form.in_stock,
      })
      .eq("id", editingId)
      .select();

    setSaving(false);

    if (error) {
      setMessage("Could not save: " + error.message);
      return;
    }

    // If the database refused the change quietly, no rows come back
    if (!data || data.length === 0) {
      setMessage(
        "Nothing was saved. Please log out, log in again, and try once more."
      );
      return;
    }

    setProducts((current) =>
      current.map((p) => (p.id === editingId ? data[0] : p))
    );
    setEditingId(null);
    setMessage("Saved.");
  }
    async function deleteProduct(product) {
    const sure = window.confirm(
      'Delete "' + product.name + '"? This cannot be undone.'
    );
    if (!sure) return;

    setMessage("");

    const { data, error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id)
      .select();

    if (error) {
      setMessage("Could not delete: " + error.message);
      return;
    }

    // If the database refused the change quietly, no rows come back
    if (!data || data.length === 0) {
      setMessage(
        "Nothing was deleted. Please log out, log in again, and try once more."
      );
      return;
    }

    setProducts((current) => current.filter((p) => p.id !== product.id));
    setMessage('Deleted "' + product.name + '".');
  }
  async function uploadCover(product, file) {
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setMessage("Please choose a JPG, PNG or WEBP picture.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("That picture is too big. Please use one under 5 MB.");
      return;
    }

    setMessage("");
    setUploadingId(product.id);
    
    // Make the picture smaller first (the helper file we just made)
    try {
      file = await shrinkImage(file);
    } catch (e) {
      // If shrinking fails, we simply upload the original picture
    }

    // A new file name each time, so the shop never shows an old saved picture
    const extension =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
        ? "webp"
        : "jpg";
    const path = "product-" + product.id + "-" + Date.now() + "." + extension;

    const { error: uploadError } = await supabase.storage
      .from("covers")
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      setUploadingId(null);
      setMessage("Could not upload the picture: " + uploadError.message);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("covers")
      .getPublicUrl(path);

    const { data, error } = await supabase
      .from("products")
      .update({ image: urlData.publicUrl })
      .eq("id", product.id)
      .select();

    setUploadingId(null);

    if (error) {
      setMessage("The picture uploaded but could not be saved: " + error.message);
      return;
    }

    // If the database refused the change quietly, no rows come back
    if (!data || data.length === 0) {
      setMessage(
        "Nothing was saved. Please log out, log in again, and try once more."
      );
      return;
    }

    setProducts((current) =>
      current.map((p) => (p.id === product.id ? data[0] : p))
    );
    setMessage('Cover saved for "' + product.name + '".');
  }

  const inputClass =
    "w-full rounded-lg border border-silver-veil bg-bone px-2 py-1 text-sm outline-none focus:border-vault-ink";

  return (
    <section>
      <AddProductForm categories={categories} onAdded={loadProducts} />
            <AddCategoryForm categories={categories} onAdded={loadProducts} />

      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-display text-2xl tracking-[-0.03em]">
          Products ({products.length})
        </h2>
        <button
          onClick={loadProducts}
          className="font-mono text-xs uppercase text-silver-veil"
        >
          Refresh
        </button>
      </div>

      {message && <p className="mb-3 font-mono text-sm">{message}</p>}
      {loading && (
        <p className="font-mono text-sm text-silver-veil">Loading...</p>
      )}
      {error && <p className="font-mono text-sm">{error}</p>}

      {!loading && !error && (
        <div className="overflow-x-auto rounded-lg bg-bone">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-silver-veil/40 font-mono text-xs uppercase text-silver-veil">
                <th className="px-4 py-3 font-normal">ID</th>
                <th className="px-4 py-3 font-normal">Name</th>
                <th className="px-4 py-3 font-normal">Category</th>
                <th className="px-4 py-3 font-normal">Price (KSh)</th>
                <th className="px-4 py-3 font-normal">Stock</th>
                <th className="px-4 py-3 font-normal">Cover</th>
                <th className="px-4 py-3 font-normal"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isEditing = editingId === product.id;

                return (
                  <tr
                    key={product.id}
                    className="border-b border-silver-veil/20 last:border-b-0"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-silver-veil">
                      {product.id}
                    </td>

                    <td className="px-4 py-3">
                      {isEditing ? (
                        <input
                          value={form.name}
                          onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                          }
                          className={inputClass}
                        />
                      ) : (
                        product.name
                      )}
                    </td>

                    <td className="px-4 py-3">
                      {isEditing ? (
                        <select
                          value={form.category}
                          onChange={(e) =>
                            setForm({ ...form, category: e.target.value })
                          }
                          className={inputClass}
                        >
                          {categories.map((c) => (
                            <option key={c.slug} value={c.slug}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        categoryName(product.category)
                      )}
                    </td>

                    <td className="px-4 py-3 font-mono">
                      {isEditing ? (
                        <input
                          value={form.price}
                          inputMode="numeric"
                          onChange={(e) =>
                            setForm({ ...form, price: e.target.value })
                          }
                          className={inputClass}
                        />
                      ) : (
                        product.price
                      )}
                    </td>

                    <td className="px-4 py-3 font-mono text-xs uppercase">
                      {isEditing ? (
                        <select
                          value={form.in_stock ? "yes" : "no"}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              in_stock: e.target.value === "yes",
                            })
                          }
                          className={inputClass}
                        >
                          <option value="yes">In stock</option>
                          <option value="no">Out of stock</option>
                        </select>
                      ) : product.in_stock ? (
                        "In stock"
                      ) : (
                        "Out of stock"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-9 shrink-0 overflow-hidden rounded-sm bg-ash-mist">
                          {product.image && (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <label className="cursor-pointer font-mono text-xs uppercase underline">
                          {uploadingId === product.id
                            ? "Uploading..."
                            : product.image
                            ? "Change"
                            : "Upload"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            disabled={uploadingId === product.id}
                            onChange={(e) => {
                              uploadCover(product, e.target.files[0]);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isEditing ? (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={saveEdit}
                            disabled={saving}
                            className="rounded-lg border border-vault-ink px-3 py-1 font-mono text-xs uppercase"
                          >
                            {saving ? "Saving..." : "Save"}
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="font-mono text-xs uppercase text-silver-veil"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={() => startEdit(product)}
                            className="rounded-lg border border-vault-ink px-3 py-1 font-mono text-xs uppercase"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteProduct(product)}
                            className="font-mono text-xs uppercase text-silver-veil"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}