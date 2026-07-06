// components/runtime/NodeCard.jsx

"use client";

const STATUS_GLYPH = {
  idle: "·",
  running: "~",
  done: "✓",
  error: "✗",
};

const STATUS_COLOR = {
  idle: "var(--ink-soft)",
  running: "var(--accent-bright)",
  done: "var(--ink)",
  error: "var(--error)",
};

const STATUS_LABEL = {
  idle: "waiting",
  running: "running",
  done: "done",
  error: "failed",
};

export function NodeCard({ name, status }) {
  const dots = ".".repeat(Math.max(2, 14 - name.length));

  return (
    <div className="flex items-center gap-2 text-sm py-0.5">
      <span style={{ color: STATUS_COLOR[status] }} className={status === "running" ? "blink-cursor" : ""}>
        {STATUS_GLYPH[status]}
      </span>
      <span style={{ color: "var(--ink)" }}>{name}</span>
      <span style={{ color: "var(--rule)" }}>{dots}</span>
      <span style={{ color: STATUS_COLOR[status] }}>{STATUS_LABEL[status]}</span>
    </div>
  );
}
