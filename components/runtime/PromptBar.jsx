"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowUp, Square } from "lucide-react";

const MAX_TITLE_LENGTH = 200;
const WARN_THRESHOLD = MAX_TITLE_LENGTH - 40;

export function PromptBar({
  value,
  onChange,
  isRunning,
  onSubmit,
  onCancel,
}) {
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef(null);

  const trimmedLength = value.trim().length;
  const tooLong = trimmedLength > MAX_TITLE_LENGTH;
  const canSubmit = !isRunning && trimmedLength > 0 && !tooLong;
  const showCounter = value.length > WARN_THRESHOLD;

  // Auto-resize textarea height as content breaks to multiple lines
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSubmit) {
        onSubmit();
      }
    }
  };

  return (
    <div className="w-full font-sans">
      {/* Gemini Gradient Outer Container */}
      <div
        className="relative p-[1.5px] transition-all duration-500 shadow-xl shadow-black/10 group"
        style={{
          borderRadius: "24px",
          background: isRunning
            ? "linear-gradient(to right, #4285F4, #9b72cb, #d96570)"
            : focused
              ? "linear-gradient(to right, #4285F4, #9b72cb, #d96570)"
              : "var(--rule)",
          boxShadow: isRunning || focused
            ? "0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 0 15px 1px color-mix(in srgb, #9b72cb 15%, transparent)"
            : "none",
        }}
      >
        {/* Inner Input Capsule - FIXED: Replaced items-end with items-center for correct cross-axis baseline matching */}
        <div
          className="flex flex-col gap-3 px-3 py-3 transition-colors duration-300 min-h-14 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          style={{
            background: "var(--paper)",
            borderRadius: "22.5px", 
          }}
        >
          {/* Expanding Multiline Textarea Input */}
          <div className="flex-1 w-full sm:mr-4 flex items-center">
            <textarea
              id="blog-title"
              ref={textareaRef}
              rows={1}
              value={value}
              disabled={isRunning}
              placeholder="e.g. The Future of AI Agents in 2025"
              onChange={(e) => onChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent border-0 outline-0 text-base tracking-wide resize-none max-h-50 overflow-y-auto block p-0 focus:ring-0 focus:outline-none"
              style={{
                color: "var(--ink)",
                fontFamily: "var(--font-sans)",
                boxShadow: "none",
                outline: "none",
                border: "none",
                lineHeight: "24px", /* Clean height line tracking matching */
              }}
            />
          </div>

          {/* Right Action Area - FIXED: Centered tracking cluster positioning */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0 self-end sm:self-auto">
            {showCounter && (
              <span
                className="text-xs shrink-0 tabular-nums px-2 py-0.5 rounded-full font-mono text-[11px]"
                style={{
                  color: tooLong ? "var(--paper)" : "var(--ink-soft)",
                  background: tooLong ? "var(--error)" : "var(--paper-dim)",
                }}
              >
                {value.length}/{MAX_TITLE_LENGTH}
              </span>
            )}

            {isRunning ? (
              <button
                type="button"
                onClick={onCancel}
                title="Stop generation"
                className="shrink-0 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  width: "36px",
                  height: "36px",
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
                className="shrink-0 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 disabled:scale-100 disabled:cursor-not-allowed"
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: canSubmit ? "var(--ink)" : "var(--rule)",
                  color: "var(--paper)",
                  border: "none",
                  cursor: canSubmit ? "pointer" : "default",
                  opacity: canSubmit ? 1 : 0.4,
                }}
              >
                <ArrowUp size={16} strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>
      </div>

      {tooLong && (
        <p
          className="text-xs mt-2 px-3 transition-colors duration-150 animate-fade-in font-sans"
          style={{ color: "var(--error)" }}
        >
          Title is too long — keep it under {MAX_TITLE_LENGTH} characters.
        </p>
      )}
    </div>
  );
}
