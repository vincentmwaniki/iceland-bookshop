const lightTones = ["#aeaeae", "#a6b8d1"];

export default function Book({ product }) {
  const textColor = lightTones.includes(product.tone) ? "#0f111a" : "#ffffff";

  return (
    <div
      className="book relative w-28 shrink-0 overflow-hidden rounded-t-sm"
      style={{
        height: product.height,
        backgroundColor: product.tone,
        color: textColor,
        boxShadow: "4px 0 10px rgba(0,0,0,0.5)",
      }}
    >
      {product.image ? (
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="block break-words p-3 font-mono text-xs uppercase leading-snug">
          {product.name}
        </span>
      )}

      {/* soft shading near the spine, so it looks like a real book */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/30 to-transparent" />
    </div>
  );
}