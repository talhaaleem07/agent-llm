// components/history/HistoryItem.jsx

// Single row in the history list.
// Shows title, eyebrow, date, reading time.
// Renders as a real link to /history/[id] — locked (non-interactive)
// while a generation is actively running. A trash icon appears on hover
// to delete the entry.

"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";

export function HistoryItem({ item, isActive, isLocked, onDelete, isDeleting }) {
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
                className="text-sm font-medium leading-snug pr-8 sm:pr-6"
                style={{ color: "var(--ink)", fontFamily: "var(--font-serif)" }}
            >
                {item.title}
            </div>
            <div
                className="text-xs mt-1 flex flex-wrap gap-2 sm:gap-3"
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

    const handleDeleteClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isDeleting) return;
        if (window.confirm(`Delete "${item.title}"? This can't be undone.`)) {
            onDelete?.(item.id);
        }
    };

    return (
        <div className="relative group border-b" style={sharedStyle}>
            <Link
                href={`/history/${item.id}`}
                className="block w-full text-left px-3 py-3 pr-10 sm:pr-8 transition-opacity hover:opacity-80"
                style={{
                    opacity: isDeleting ? 0.4 : 1,
                    pointerEvents: isDeleting ? "none" : "auto",
                }}
            >
                {content}
            </Link>
            <button
                type="button"
                onClick={handleDeleteClick}
                disabled={isDeleting}
                title="Delete this blog"
                className="absolute top-3 right-2 p-1.5 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                style={{
                    color: "var(--error)",
                    cursor: isDeleting ? "default" : "pointer",
                    background: "none",
                    border: "none",
                }}
            >
                <Trash2 size={13} />
            </button>
        </div>
    );
}