export default function Hero() {
  return (
    <section className="bg-vault-ink text-bone">
      <div className="mx-auto max-w-[1280px] px-6 py-24 md:py-32">
        <p className="mb-6 font-mono text-sm uppercase tracking-wide text-silver-veil">
          Books and stationery
        </p>

        <h1 className="max-w-[900px] font-display text-5xl leading-[0.95] tracking-[-0.04em] md:text-[84px]">
          Every book has its own shelf.
        </h1>

        <p className="mt-8 max-w-[560px] text-base text-silver-veil">
          Books, exercise books, textbooks, storybooks, files and pens. Pick a
          shelf, add to your cart, and pay with M-Pesa.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="#shelves"
            className="inline-flex items-center gap-3 rounded-lg bg-charcoal/60 px-4 py-3 text-sm uppercase tracking-wide text-bone"
          >
            Browse the shelves
            <span className="blue-mark" />
          </a>
        </div>
      </div>
    </section>
  );
}