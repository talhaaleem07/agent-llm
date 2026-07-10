// app/history/[id]/not-found.jsx

import Link from "next/link";

export default function NotFound() {
    return (
        <main className="h-full overflow-y-auto px-4 py-10 md:py-16">
            <div className="max-w-2xl mx-auto">
                <div
                    className="text-xs uppercase tracking-widest mb-1"
                    style={{ color: "var(--accent)" }}
                >
                    agent console
                </div>
                <h1
                    className="text-2xl font-bold mb-3"
                    style={{ fontFamily: "var(--font-serif)" }}
                >
                    Generation not found
                </h1>
                <p className="text-sm mb-6" style={{ color: "var(--ink-soft)" }}>
                    This blog post doesn&apos;t exist — it may have been deleted, or
                    the link is wrong.
                </p>
                <Link
                    href="/"
                    className="text-xs uppercase tracking-widest px-4 py-2 border inline-block"
                    style={{ borderColor: "var(--ink)", color: "var(--ink)" }}
                >
                    ← back to agent console
                </Link>
            </div>
        </main>
    );
}