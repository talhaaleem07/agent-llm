// components/output/TagList.jsx

"use client";

export function TagList({ tags }) {
  if (!tags?.length) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {tags.map((tag) => (
        <span
          key={tag}
          className="text-xs uppercase tracking-wide px-2 py-1 border"
          style={{ borderColor: "var(--rule)", color: "var(--accent)" }}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
