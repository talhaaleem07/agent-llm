// components/runtime/PipelineStatus.jsx

"use client";

import { NodeCard } from "./NodeCard";

const NODE_LABELS = [
  ["plan", "plan"],
  ["write", "write"],
  ["illustrate", "illustrate"],
  ["compose", "compose"],
];

export function PipelineStatus({ pipeline }) {
  return (
    <div
      className="border px-4 py-3 mt-4"
      style={{ borderColor: "var(--rule)", background: "var(--paper-dim)" }}
    >
      <div className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--accent)" }}>
        pipeline
      </div>
      {NODE_LABELS.map(([key, label]) => (
        <NodeCard key={key} name={label} status={pipeline[key]} />
      ))}
    </div>
  );
}
