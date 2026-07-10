// app/page.jsx

"use client";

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
    <div className="h-full flex flex-col">

      {/* Top bar — brand only, top left */}
      <div className="shrink-0 h-16 flex items-center justify-start px-6">
        <span
          className="text-2xl font-bold tracking-wide"
          style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
        >
          Blog Agent
        </span>
      </div>

      {!hasStarted ? (
        /* Idle state — centered, ChatGPT-style */
        <div className="flex-1 min-h-0 flex items-center justify-center px-4">
          <div className="w-full max-w-2xl">
            <p
              className="text-lg font-bold text-center mb-4"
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
        <main className="flex-1 min-h-0 overflow-y-auto px-4">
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