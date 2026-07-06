// components/history/HistoryItem.jsx

// Single row in the history list.
// Shows title, eyebrow, date, reading time.
// Renders as a real link to /history/[id] — locked (non-interactive)
// while a generation is actively running.

"use client";

import Link from "next/link";

export function HistoryItem({ item, isActive, isLocked }) {
    const date = new Date(item.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    const content = (
        <>
            {item.eyebrow && (
                <div
                    className="text-xs uppercase tracking-widest mb-1"
                    style={{ color: "var(--accent)" }}
                >
                    {item.eyebrow}
                </div>
            )}
            <div
                className="text-sm font-medium leading-snug"
                style={{ color: "var(--ink)", fontFamily: "var(--font-serif)" }}
            >
                {item.title}
            </div>
            <div
                className="text-xs mt-1 flex gap-3"
                style={{ color: "var(--ink-soft)" }}
            >
                <span>{date}</span>
                {item.readingTime && <span>{item.readingTime} min read</span>}
                {item.tone && <span>{item.tone}</span>}
            </div>
        </>
    );

    const sharedStyle = {
        borderColor: "var(--rule)",
        background: isActive ? "var(--paper-dim)" : "transparent",
    };

    if (isLocked) {
        return (
            <div
                title="Agent is running — wait for it to finish"
                className="w-full text-left px-3 py-3 border-b"
                style={{ ...sharedStyle, opacity: 0.5, cursor: "not-allowed" }}
            >
                {content}
            </div>
        );
    }

    return (
        <Link
            href={`/history/${item.id}`}
            className="block w-full text-left px-3 py-3 border-b transition-opacity hover:opacity-80"
            style={sharedStyle}
        >
            {content}
        </Link>
    );
}