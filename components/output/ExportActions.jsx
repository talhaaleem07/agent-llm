// components/output/ExportActions.jsx

"use client";

import { useState } from "react";
import { marked } from "marked";
import { sanitizeHtml } from "../../backend/utils/sanitizeHtml.js";

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildStandaloneHtml({ title, subtitle, markdown, eyebrow, palette, imageUrl }) {
  const bodyHtml = sanitizeHtml(marked.parse(markdown || ""));

  // Build gradient from palette, fall back to a neutral dark gradient
  const colors =
    palette && palette.length >= 2
      ? palette
      : ["#1E293B", "#4F46E5", "#F8FAFC"];
  const gradient = `linear-gradient(135deg, ${colors.join(", ")})`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(subtitle || "")}" />
<style>
  body { font-family: Georgia, serif; max-width: 720px; margin: 4rem auto; padding: 0 1.5rem; line-height: 1.7; color: #1a1a17; background: #f4f1e9; }
  h1 { font-size: 2rem; margin-bottom: 0.25rem; }
  .eyebrow { font-family: ui-monospace, monospace; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.75rem; color: #6b5b3f; }
  .subtitle { font-style: italic; color: #4a4740; margin-top: 0.5rem; }
  h2 { font-family: ui-monospace, monospace; text-transform: uppercase; font-size: 1rem; letter-spacing: 0.04em; border-bottom: 1px solid #d8d1bd; padding-bottom: 0.5rem; margin-top: 2.5rem; }
  .hero {
    width: 100%;
    min-height: 220px;
    background: ${gradient};
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 2rem 2rem 1.5rem;
    margin-bottom: 2rem;
    box-sizing: border-box;
    position: relative;
  }
  .hero .eyebrow-badge {
    position: absolute;
    top: 1rem;
    left: 1.5rem;
    font-family: ui-monospace, monospace;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-size: 0.7rem;
    background: #f4f1e9;
    color: #1a1a17;
    padding: 0.2rem 0.5rem;
  }
  .hero h1 {
    color: #f8fafc;
    font-family: Georgia, serif;
    font-size: 2rem;
    margin: 0;
    text-shadow: 0 1px 8px rgba(0,0,0,0.4);
    line-height: 1.25;
  }
</style>
</head>
<body>
<div class="hero" style="background:${gradient}">
    ${imageUrl ? `<img src="${imageUrl}" alt="${escapeHtml(title)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;"/>` : ""}
    <div style="position:absolute;inset:0;background:linear-gradient(to top,${colors[0]}ee 0%,${colors[0]}66 40%,transparent 100%)"></div>
    ${eyebrow ? `<span class="eyebrow-badge">${escapeHtml(eyebrow)}</span>` : ""}
    <h1>${escapeHtml(title)}</h1>
  </div>
  ${subtitle ? `<p class="subtitle">${escapeHtml(subtitle)}</p>` : ""}
  <hr style="border: none; border-top: 1px solid #d8d1bd; margin: 1.5rem 0;" />
  ${bodyHtml}
</body>
</html>`;
}

export function ExportActions({ title, subtitle, eyebrow, markdown, palette, imageUrl }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const html = buildStandaloneHtml({ title, subtitle, markdown, eyebrow, palette, imageUrl });
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title || "blog-post").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:gap-3 mt-8 pt-4 border-t" style={{ borderColor: "var(--rule)" }}>
      <button
        type="button"
        onClick={handleCopy}
        className="w-full sm:w-auto px-4 py-2 text-xs uppercase tracking-widest border"
        style={{ borderColor: "var(--ink)", color: "var(--ink)" }}
      >
        {copied ? "copied ✓" : "copy markdown"}
      </button>
      <button
        type="button"
        onClick={handleDownload}
        className="w-full sm:w-auto px-4 py-2 text-xs uppercase tracking-widest border"
        style={{ borderColor: "var(--ink)", background: "var(--ink)", color: "var(--paper)" }}
      >
        download html
      </button>
    </div>
  );
}