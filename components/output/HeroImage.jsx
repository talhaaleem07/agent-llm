// components/output/HeroImage.jsx

"use client";

export function HeroImage({ palette, eyebrow, title, imageUrl }) {
  const [dark, accent, light] = palette?.length >= 3
    ? palette
    : ["#0F2044", "#2563EB", "#F1F5F9"];

  return (
    <div
      className="relative w-full overflow-hidden border"
      style={{
        minHeight: "220px",
        height: "260px",
        borderColor: "var(--ink)",
        background: dark,
      }}
    >
      {/* Real AI-generated image */}
      {imageUrl && (
        <img
          src={imageUrl}
          alt={title}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
          }}
        />
      )}

      {/* Gradient overlay — always shown so text is readable over the image */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: imageUrl
            ? `linear-gradient(to top, ${dark}ee 0%, ${dark}88 40%, transparent 100%)`
            : `linear-gradient(135deg, ${dark} 0%, ${accent}88 60%, transparent 100%)`,
        }}
      />

      {/* Eyebrow badge */}
      {eyebrow && (
        <span
          className="absolute text-xs uppercase tracking-widest px-2 py-1"
          style={{
            top: "1.25rem",
            left: "1.5rem",
            background: `${accent}33`,
            color: light,
            border: `1px solid ${accent}66`,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.1em",
          }}
        >
          {eyebrow}
        </span>
      )}

      {/* Title — sits at the bottom over the dark gradient */}
      <div
        className="absolute flex flex-col justify-end"
        style={{ inset: 0, padding: "1.5rem" }}
      >
        <h1
          className="text-xl sm:text-2xl md:text-3xl font-bold leading-tight"
          style={{
            color: light,
            fontFamily: "var(--font-serif)",
            textShadow: `0 2px 20px ${dark}`,
            maxWidth: "85%",
          }}
        >
          {title}
        </h1>
      </div>
    </div>
  );
}