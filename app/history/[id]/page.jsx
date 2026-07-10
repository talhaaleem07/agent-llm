// app/history/[id]/page.jsx

// Server Component. Renders one saved generation at a real, bookmarkable
// URL. Reads straight from the DB (no self-fetch over HTTP) using the
// same query the /api/history/:id route uses.

import { notFound } from "next/navigation";
import { getGenerationById } from "../../../backend/db/queries.js";
import { HeroImage } from "../../../components/output/HeroImage";
import { TagList } from "../../../components/output/TagList";
import { BlogContent } from "../../../components/output/BlogContent";
import { ExportActions } from "../../../components/output/ExportActions";

export async function generateMetadata({ params }) {
    const { id } = await params;

    try {
        const row = await getGenerationById(id);
        if (!row) return { title: "Not found — Blog Agent" };
        return {
            title: `${row.title} — Blog Agent`,
            description: row.subtitle ?? undefined,
        };
    } catch (err) {
        console.error("[history page metadata]", err.message);
        return { title: "Not found — Blog Agent" };
    }
}

export default async function HistoryEntryPage({ params }) {
    const { id } = await params;

    let row = null;
    try {
        row = await getGenerationById(id);
    } catch (err) {
        console.error("[history page]", err?.message || err);
        return (
            <main className="h-full overflow-y-auto px-4 py-10 md:py-16">
                <div className="max-w-2xl mx-auto">
                    <p className="text-sm" style={{ color: "var(--error)" }}>
                        We could not load this saved blog right now.
                    </p>
                </div>
            </main>
        );
    }

    if (!row) {
        notFound();
    }

    const safeRow = {
        title: row?.title ?? "Untitled blog",
        subtitle: row?.subtitle ?? null,
        palette: Array.isArray(row?.palette) ? row.palette : [],
        eyebrow: row?.eyebrow ?? null,
        imageUrl: row?.imageUrl ?? null,
        tags: Array.isArray(row?.tags) ? row.tags : [],
        markdown: row?.markdown ?? "",
        wordCount: row?.wordCount ?? null,
        readingTime: row?.readingTime ?? null,
    };

    return (
        <main className="h-full overflow-y-auto px-4 py-10 md:py-16">
            <div className="max-w-2xl mx-auto">
                <section>
                    <HeroImage
                        palette={safeRow.palette}
                        eyebrow={safeRow.eyebrow}
                        title={safeRow.title}
                        imageUrl={safeRow.imageUrl}
                    />
                    <TagList tags={safeRow.tags} />
                    <BlogContent
                        subtitle={safeRow.subtitle}
                        markdown={safeRow.markdown}
                        wordCount={safeRow.wordCount}
                        readingTime={safeRow.readingTime}
                    />
                    <ExportActions
                        title={safeRow.title}
                        subtitle={safeRow.subtitle}
                        eyebrow={safeRow.eyebrow}
                        markdown={safeRow.markdown}
                        palette={safeRow.palette}
                        imageUrl={safeRow.imageUrl}
                    />
                </section>
            </div>
        </main>
    );
}