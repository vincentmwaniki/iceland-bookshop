import { supabase } from "../lib/supabase";
import ShelfBook from "./ShelfBook";
import AddButton from "./AddButton";
import Reveal from "./Reveal";

// A clean floating shelf, like in the BOOKS design
const board = {
  height: 16,
  margin: "0 -12px",
  borderRadius: 4,
  background: "linear-gradient(#f1e9da, #d9ccb4)",
  boxShadow: "0 18px 22px -10px rgba(60,45,20,0.35)",
};

// Cuts a list into rows, for example 5 books per row
function chunk(list, size) {
  const rows = [];
  for (let i = 0; i < list.length; i += size) {
    rows.push(list.slice(i, i + size));
  }
  return rows;
}

function Rows({ items, perRow }) {
  const gridClass =
    perRow === 5 ? "grid grid-cols-5 gap-4 px-2" : "grid grid-cols-3 gap-3 px-2";

  return chunk(items, perRow).map((row, rowIndex) => (
    <Reveal key={rowIndex} className="mb-14">
      {/* the books standing on the shelf */}
      <div className={gridClass + " items-end pt-10"}>
        {row.map((product) => (
          <ShelfBook key={product.id} product={product} />
        ))}
      </div>
      <div style={board} />

      {/* name, price and Add under each book */}
      <div className={gridClass + " pt-6"}>
        {row.map((product) => (
          <div key={product.id} className="mx-auto w-full max-w-[150px]">
            <p
              className="text-sm leading-snug"
              style={{ color: "#2b2144" }}
            >
              {product.name}
            </p>
            <p
              className="mt-1 font-mono text-sm"
              style={{ color: "#8f6420" }}
            >
              KSh {product.price}
            </p>
            {product.in_stock ? (
              <AddButton product={product} />
            ) : (
              <p
                className="mt-3 font-mono text-xs uppercase"
                style={{ color: "#8a7a6a" }}
              >
                Out of stock
              </p>
            )}
          </div>
        ))}
      </div>
    </Reveal>
  ));
}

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
        <p className="font-mono text-sm" style={{ color: "#8a7a6a" }}>
          The shelves could not be loaded. Please refresh the page.
        </p>
      </div>
    );
  }

  return (
    <div id="shelves">
      {categories.map((category, index) => {
        const items = products.filter((p) => p.category === category.slug);

        return (
          <section
            key={category.slug}
            id={"category-" + category.slug}
            className="scroll-mt-24"
            style={{ background: index % 2 === 0 ? "#f7f1e8" : "#fbf6ee" }}
          >
            <div className="mx-auto max-w-[1000px] px-4 py-14 md:py-16">
              <p
                className="mb-2 font-mono text-sm uppercase tracking-wide"
                style={{ color: "#8a7a6a" }}
              >
                Shelf {String(index + 1).padStart(2, "0")}
              </p>
              <h2
                className="mb-8 font-display text-4xl tracking-[-0.03em] md:text-5xl"
                style={{ color: "#2b2144" }}
              >
                {category.name}
              </h2>

              {items.length === 0 ? (
                <div className="mb-10">
                  <p
                    className="pb-6 pt-10 font-mono text-sm"
                    style={{ color: "#8a7a6a" }}
                  >
                    Nothing on this shelf yet.
                  </p>
                  <div style={board} />
                </div>
              ) : (
                <>
                  <div className="hidden md:block">
                    <Rows items={items} perRow={5} />
                  </div>
                  <div className="md:hidden">
                    <Rows items={items} perRow={3} />
                  </div>
                </>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}