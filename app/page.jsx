// app/page.jsx

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAgent } from "../components/shellClient";
import { PromptBar } from "../components/runtime/PromptBar";
import { PipelineStatus } from "../components/runtime/PipelineStatus";
import { HeroImage } from "../components/output/HeroImage";
import { TagList } from "../components/output/TagList";
import { BlogContent } from "../components/output/BlogContent";
import { ExportActions } from "../components/output/ExportActions";

export default function Page() {
  const [title, setTitle] = useState("");
  const {
    pipeline,
    result,
    error,
    isRunning,
    generate,
    cancel,
    toggleHistory,
    isMobile,
  } = useAgent();

  const handleSubmit = () => {
    if (isRunning) return;
    generate(title);
    setTitle("");
  };

  const showPipeline = isRunning || Object.values(pipeline).some((s) => s !== "idle");
  const hasStarted = showPipeline || !!result?.markdown || !!error;

  const promptBar = (
    <PromptBar
      value={title}
      onChange={setTitle}
      isRunning={isRunning}
      onSubmit={handleSubmit}
      onCancel={cancel}
    />
  );

  return (
    <div className="h-full flex flex-col overflow-x-hidden">
      <div className="shrink-0 flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="flex items-center rounded-md px-1 py-1 -ml-1 transition-opacity hover:opacity-80"
          style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
        >
          <span className="text-xl sm:text-2xl font-bold tracking-wide">
            Blog Agent
          </span>
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={toggleHistory}
            className="rounded-full border px-3 py-1.5 text-xs uppercase tracking-widest"
            style={{ borderColor: "var(--rule)", color: "var(--accent)" }}
          >
            history
          </button>
        )}
      </div>

      {!hasStarted ? (
        /* Idle state — centered, ChatGPT-style */
        <div className="flex-1 min-h-0 flex items-center justify-center px-3 sm:px-4">
          <div className="w-full max-w-2xl">
            <p
              className="text-base sm:text-lg font-bold text-center mb-4 px-2"
              style={{ color: "var(--ink-soft)" }}
            >
              One title in. A four-node agent plans, writes, illustrates, and composes the post.
            </p>
            {promptBar}
          </div>
        </div>
) : (
        /* Active state — content scrolls inside <main>. The composer is a
           sticky child *inside* that same scroll container (not a sibling
           overlay), so the native scrollbar — which always renders on top
           of everything inside its own scroll box — is never covered, and
           still runs the full height of the pane. */
        <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4">
          <div className="max-w-2xl mx-auto min-h-full flex flex-col">

            <div className="flex-1 pt-2">
              {error && (
                <div
                  className="mt-4 px-4 py-3 border text-sm"
                  style={{ borderColor: "var(--error)", color: "var(--error)" }}
                >
                  {error}
                </div>
              )}

              {result?.markdown && (
                <section className="mt-6">
                  <HeroImage
                    palette={result.palette}
                    eyebrow={result.eyebrow}
                    title={result.title}
                    imageUrl={result.imageUrl}
                  />
                  <TagList tags={result.tags} />
                  <BlogContent
                    subtitle={result.subtitle}
                    markdown={result.markdown}
                    wordCount={result.wordCount}
                    readingTime={result.readingTime}
                  />
                  <ExportActions
                    title={result.title}
                    subtitle={result.subtitle}
                    eyebrow={result.eyebrow}
                    markdown={result.markdown}
                    palette={result.palette}
                    imageUrl={result.imageUrl}
                  />
                </section>
              )}
            </div>

            <div
              className="sticky bottom-0 pb-6 pt-3"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, var(--paper) 35%)",
              }}
            >
              {showPipeline && <PipelineStatus pipeline={pipeline} />}
              {promptBar}
            </div>

          </div>
        </main>
      )}

    </div>
  );
}