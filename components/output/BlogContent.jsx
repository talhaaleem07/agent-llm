// components/output/BlogContent.jsx

"use client";

import ReactMarkdown from "react-markdown";

export function BlogContent({ subtitle, markdown, wordCount, readingTime }) {
  return (
    <div className="mt-6">
      {subtitle && (
        <p
          className="text-base mb-4"
          style={{ color: "var(--ink-soft)", fontFamily: "var(--font-serif)", fontStyle: "italic" }}
        >
          {subtitle}
        </p>
      )}

      <div
        className="flex items-center gap-4 text-xs uppercase tracking-widest mb-6 pb-3 border-b"
        style={{ color: "var(--accent)", borderColor: "var(--rule)" }}
      >
        {typeof wordCount === "number" && <span>{wordCount} words</span>}
        {typeof readingTime === "number" && <span>{readingTime} min read</span>}
      </div>

      <div className="blog-prose max-w-full overflow-x-hidden">
        <ReactMarkdown>{markdown}</ReactMarkdown>
      </div>
    </div>
  );
}
