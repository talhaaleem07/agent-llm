// components/runtime/PromptBar.jsx

"use client";

import { useState } from "react";
import { ArrowUp, Square } from "lucide-react";

// Keep in sync with MAX_TITLE_LENGTH in app/api/blog/generate/route.js
const MAX_TITLE_LENGTH = 200;
const WARN_THRESHOLD = MAX_TITLE_LENGTH - 40; // start showing the counter near the limit

/**
 * Unified composer bar — replaces TitleInput + RunButton.
 *
 * @param {string}   value
 * @param {function} onChange
 * @param {boolean}  isRunning  — true while SSE stream is in flight; drives all disabled/icon-swap states
 * @param {function} onSubmit   — start generation
 * @param {function} onCancel   — stop/abort generation
 */
export function PromptBar({
  value,
  onChange,
  isRunning,
  onSubmit,
  onCancel,
}) {
  const [focused, setFocused] = useState(false);

  const trimmedLength = value.trim().length;
  const tooLong = trimmedLength > MAX_TITLE_LENGTH;
  const canSubmit = !isRunning && trimmedLength > 0 && !tooLong;
  const showCounter = value.length > WARN_THRESHOLD;

  const active = isRunning || focused;

  return (
    <div className="w-full">
      <label
        htmlFor="blog-title"
        className="block text-xs uppercase tracking-widest mb-2"
        style={{ color: "var(--accent)" }}
      >
        blog_title
      </label>

      {/* Pill container */}
      <div
        className="flex items-center gap-3 px-4 py-3 transition-all duration-200"
        style={{
          border: "1.5px solid",
          borderColor: isRunning
            ? "var(--accent-bright)"
            : focused
              ? "var(--ink)"
              : "var(--rule)",
          borderRadius: "9999px",
          background: "var(--paper)",
          boxShadow: isRunning
            ? "0 0 0 4px color-mix(in srgb, var(--accent-bright) 18%, transparent), 0 4px 16px -4px color-mix(in srgb, var(--accent-bright) 35%, transparent)"
            : focused
              ? "0 0 0 4px color-mix(in srgb, var(--ink) 8%, transparent), 0 4px 14px -6px color-mix(in srgb, var(--ink) 35%, transparent)"
              : "0 1px 0 0 var(--rule)",
          transform: active ? "translateY(-1px)" : "translateY(0)",
        }}
      >
        {/* Prompt glyph — blinking cursor only while idle & empty, like a real terminal prompt */}
        <span
          className={!isRunning && !value ? "blink-cursor" : ""}
          style={{
            fontSize: "0.95rem",
            lineHeight: 1,
            color: isRunning ? "var(--accent-bright)" : focused ? "var(--accent)" : "var(--ink-soft)",
            fontFamily: "var(--font-mono)",
            fontWeight: 600,
            userSelect: "none",
            flexShrink: 0,
          }}
        >
          {">"}
        </span>

        {/* Input */}
        <input
          id="blog-title"
          type="text"
          value={value}
          disabled={isRunning}
          placeholder="e.g. The Future of AI Agents in 2025"
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && canSubmit) onSubmit();
          }}
          className="flex-1 bg-transparent outline-none placeholder:opacity-35"
          style={{
            color: "var(--ink)",
            fontFamily: "var(--font-mono)",
            fontSize: "0.95rem",
            minWidth: 0,
          }}
        />

        {/* Character counter — only appears as you approach the limit */}
        {showCounter && (
          <span
            className="text-xs shrink-0 tabular-nums px-1.5 py-0.5 rounded-full"
            style={{
              color: tooLong ? "var(--paper)" : "var(--ink-soft)",
              background: tooLong ? "var(--error)" : "var(--paper-dim)",
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
            }}
          >
            {value.length}/{MAX_TITLE_LENGTH}
          </span>
        )}

        {/* Send / Stop button inside the pill */}
        {isRunning ? (
          <button
            type="button"
            onClick={onCancel}
            title="Stop generation"
            className="shrink-0 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              background: "var(--error)",
              color: "var(--paper)",
              border: "none",
              cursor: "pointer",
            }}
          >
            <Square size={11} fill="currentColor" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSubmit}
            title="Run agent"
            className="shrink-0 flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95 disabled:scale-100 disabled:cursor-not-allowed"
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              background: canSubmit ? "var(--ink)" : "var(--rule)",
              color: "var(--paper)",
              border: "none",
              cursor: canSubmit ? "pointer" : "default",
              boxShadow: canSubmit ? "0 2px 6px -1px color-mix(in srgb, var(--ink) 50%, transparent)" : "none",
            }}
          >
            <ArrowUp size={15} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Hint text */}
      <p
        className="text-xs mt-2 px-1 transition-colors duration-150"
        style={{
          color: tooLong ? "var(--error)" : "var(--ink-soft)",
          fontFamily: "var(--font-mono)",
        }}
      >
        {isRunning
          ? "Agent is running… click ■ to stop."
          : tooLong
            ? `Title is too long — keep it under ${MAX_TITLE_LENGTH} characters.`
            : "Press Enter or ↑ to start generation."}
      </p>
    </div>
  );
}