import Header from "./components/Header";
import Hero from "./components/Hero";
import Shelves from "./components/Shelves";
import { supabase } from "./lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data: categories } = await supabase
    .from("categories")
    .select("slug, name")
    .order("position")
    .order("created_at");

  return (
    <main>
      <Header categories={categories || []} />
      <Hero categories={categories || []} />
      <Shelves />
    </main>
  );
}