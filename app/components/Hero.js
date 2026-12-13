import SearchBox from "./SearchBox";


// The stacked books that form the tower
const tower = [
  { x: 740, y: 515, w: 160, h: 30, c: "#3b2a55" },
  { x: 755, y: 485, w: 140, h: 30, c: "#5a3f6b" },
  { x: 735, y: 455, w: 150, h: 30, c: "#3b2a55" },
  { x: 765, y: 427, w: 120, h: 28, c: "#6b4a73" },
  { x: 750, y: 399, w: 135, h: 28, c: "#3b2a55" },
  { x: 775, y: 373, w: 100, h: 26, c: "#5a3f6b" },
  { x: 790, y: 349, w: 80, h: 24, c: "#3b2a55" },
];

// Small books that float in the sky: position, size, color, tilt, delay
const floaters = [
  { left: "52%", top: "14%", w: 34, h: 46, c: "#e8a5a0", tilt: "-14deg", d: "0s" },
  { left: "63%", top: "30%", w: 28, h: 38, c: "#f6d3a8", tilt: "10deg", d: "1.2s" },
  { left: "74%", top: "10%", w: 38, h: 50, c: "#8f7fb8", tilt: "-6deg", d: "2.4s" },
  { left: "86%", top: "26%", w: 30, h: 40, c: "#fff1d0", tilt: "16deg", d: "0.6s" },
  { left: "92%", top: "8%", w: 26, h: 36, c: "#e8a5a0", tilt: "-18deg", d: "3s" },
];

// Pages that drift down slowly, like petals
const pages = [
  { left: "48%", d: "0s" },
  { left: "58%", d: "3s" },
  { left: "68%", d: "6s" },
  { left: "78%", d: "9s" },
  { left: "88%", d: "1.5s" },
  { left: "96%", d: "7.5s" },
];

export default function Hero({ categories = [] }) {
  return (
    <section
      className="relative overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #241f4a 0%, #5a4a8f 55%, #b8779a 80%, #e9a98f 100%)",
      }}
    >
      {/* the picture: sun, hills, book tower and two students */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[55%] w-full md:inset-0 md:h-full"
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff1d0" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f6c98f" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f6c98f" stopOpacity="0" />
          </radialGradient>

          <g id="student" fill="#0e0a1f">
            <circle cx="0" cy="-46" r="13" />
            <path d="M-18 0 C-18 -24 -8 -34 2 -34 C14 -34 20 -22 20 0 Z" />
            <rect x="-18" y="-8" width="56" height="10" rx="5" />
            <path
              d="M22 -14 L42 -20 L62 -14 L62 0 L42 -6 L22 0 Z"
              fill="#f6d3a8"
              opacity="0.9"
            />
          </g>
        </defs>

        <g className="sun-glow">
          <circle cx="820" cy="360" r="260" fill="url(#sunGlow)" />
          <circle cx="820" cy="360" r="70" fill="#fff1d0" opacity="0.9" />
        </g>

        {/* far hills */}
        <path
          d="M0 470 C 160 400, 280 420, 420 450 C 560 480, 640 380, 800 400 C 960 420, 1080 500, 1240 450 C 1340 420, 1400 430, 1440 450 L1440 720 L0 720 Z"
          fill="#7a68a8"
          opacity="0.75"
        />

        {/* middle hills */}
        <path
          d="M0 540 C 200 480, 360 520, 520 540 C 700 565, 820 500, 1000 520 C 1180 540, 1300 500, 1440 520 L1440 720 L0 720 Z"
          fill="#54478a"
        />

        {/* the tower of books */}
        {tower.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="3" fill={b.c} />
            <rect
              x={b.x + 10}
              y={b.y + 9}
              width={b.w - 20}
              height="3"
              rx="1.5"
              fill="#f6d3a8"
              opacity="0.3"
            />
          </g>
        ))}
        <path d="M790 349 L830 310 L870 349 Z" fill="#2a1f40" />

        {/* front hill */}
        <path
          d="M0 640 C 220 590, 420 600, 640 630 C 820 655, 1000 620, 1180 600 C 1300 588, 1380 600, 1440 612 L1440 720 L0 720 Z"
          fill="#241c3f"
        />

        {/* two students reading */}
        <use href="#student" transform="translate(600 628)" />
        <use href="#student" transform="translate(735 642) scale(-0.85 0.85)" />
      </svg>

      {/* a soft shade on the left so the words stay easy to read */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(20,15,45,0.5) 0%, rgba(20,15,45,0) 60%)",
        }}
      />

      {/* floating books */}
      {floaters.map((f, i) => (
        <div
          key={i}
          className={"float-book " + (i < 2 ? "hidden sm:block" : "")}
          style={{
            left: f.left,
            top: f.top,
            width: f.w,
            height: f.h,
            background: f.c,
            boxShadow: "inset 5px 0 0 rgba(0,0,0,0.18)",
            animationDelay: f.d,
            "--tilt": f.tilt,
          }}
        />
      ))}

      {/* drifting pages */}
      {pages.map((p, i) => (
        <div
          key={i}
          className="page-drift"
          style={{ left: p.left, animationDelay: p.d }}
        />
      ))}

      {/* the words */}
      <div className="relative z-10 mx-auto flex min-h-[820px] max-w-[1280px] flex-col justify-start px-6 pb-48 pt-24 md:min-h-[760px] md:pt-28">
        <p
          className="mb-5 font-mono text-sm uppercase tracking-[0.2em]"
          style={{ color: "#f6d3a8" }}
        >
          Books and stationery
        </p>

        <h1
          className="font-display text-[44px] leading-[0.9] tracking-[-0.04em] sm:text-6xl md:text-[104px]"
          style={{ color: "#fff6e6" }}
        >
          ICELAND
          <br />
          BOOKSHOP
        </h1>

        <p className="mt-8 max-w-[460px] text-base" style={{ color: "#f3dfc4" }}>
          Books, exercise books, textbooks, storybooks, files and pens. Pick a
          shelf, add to your cart, and pay with M-Pesa.
        </p>

        <div className="mt-8 max-w-[460px]">
          <SearchBox categories={categories} variant="hero" />
        </div>

        <div className="mt-6">
          <a
            href="#shelves"
            className="inline-flex items-center gap-3 rounded-full border px-6 py-3 text-sm uppercase tracking-wide"
            style={{ borderColor: "#fff6e6", color: "#fff6e6" }}
          >
            Browse the shelves
            <span
              className="inline-block h-2 w-2"
              style={{ background: "#f6c98f" }}
            />
          </a>
        </div>
      </div>
    </section>
  );
}