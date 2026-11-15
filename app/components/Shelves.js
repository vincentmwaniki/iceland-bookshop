import { supabase } from "../lib/supabase";
import Book from "./Book";
import AddButton from "./AddButton";

// The dark wooden back and sides of the shelf
const backPanel = {
  background:
    "repeating-linear-gradient(90deg, rgba(0,0,0,0.10) 0px, rgba(0,0,0,0.10) 2px, transparent 2px, transparent 9px), linear-gradient(#4a3020, #2e1d12)",
  borderTop: "14px solid #6b4423",
  borderLeft: "14px solid #6b4423",
  borderRight: "14px solid #6b4423",
};

// The wooden board the books stand on
const board = {
  height: 22,
  background: "linear-gradient(#c58b4e, #9a6633 55%, #7a4f26)",
  borderTop: "2px solid #dba66b",
  boxShadow: "0 12px 16px -6px rgba(0,0,0,0.6)",
};

export default async function Shelves() {
  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("*")
    .order("position")
    .order("created_at");

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("*")
    .order("id");

  if (categoriesError || productsError || !categories || !products) {
    return (
      <div id="shelves" className="mx-auto max-w-[1280px] px-6 py-24">
        <p className="font-mono text-sm text-silver-veil">
          The shelves could not be loaded. Please refresh the page.
        </p>
      </div>
    );
  }

  return (
    <div id="shelves">
      {categories.map((category, index) => {
        const isDark = index % 2 === 1;
        const items = products.filter((p) => p.category === category.slug);

        return (
          <section
            key={category.slug}
            className={
              isDark ? "bg-vault-ink text-bone" : "bg-ash-mist text-vault-ink"
            }
          >
            <div className="mx-auto max-w-[1280px] px-6 py-16 md:py-20">
              <p className="mb-3 font-mono text-sm uppercase tracking-wide text-silver-veil">
                Shelf {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mb-10 font-display text-4xl tracking-[-0.03em] md:text-5xl">
                {category.name}
              </h2>

              <div className="overflow-x-auto pb-8">
                <div className="min-w-max">
                  {/* The wooden shelf with books standing on it */}
                  <div style={backPanel}>
                    <div className="flex min-h-[170px] items-end gap-4 px-6 pt-10">
                      {items.length === 0 ? (
                        <p className="pb-6 font-mono text-sm text-silver-veil">
                          Nothing on this shelf yet.
                        </p>
                      ) : (
                        items.map((product) => (
                          <Book key={product.id} product={product} />
                        ))
                      )}
                    </div>
                    <div style={board} />
                  </div>

                  {/* Name, price and Add button under each book */}
                  <div className="flex gap-4 pl-[38px] pt-5">
                    {items.map((product) => (
                      <div key={product.id} className="w-28 shrink-0">
                        <p className="text-sm leading-snug">{product.name}</p>
                        <p className="mt-1 font-mono text-sm text-silver-veil">
                          KSh {product.price}
                        </p>
                        <AddButton product={product} isDark={isDark} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}