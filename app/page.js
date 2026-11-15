import Header from "./components/Header";
import Hero from "./components/Hero";
import Shelves from "./components/Shelves";
export const dynamic = "force-dynamic";
export default function Home() {
  return (
    <main>
      <Header />
      <Hero />
      <Shelves />
    </main>
  );
}