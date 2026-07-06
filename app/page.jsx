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

  return (
    <main className="px-4 py-10 md:py-16">
      <div className="max-w-2xl mx-auto">

        <header className="mb-10">
          <div
            className="text-xs uppercase tracking-widest mb-1"
            style={{ color: "var(--accent)" }}
          >
            agent console
          </div>
          <h1
            className="text-2xl font-bold"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Blog Agent
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>
            One title in. A four-node agent plans, writes, illustrates, and composes the post.
          </p>
        </header>

        <PromptBar
          value={title}
          onChange={setTitle}
          isRunning={isRunning}
          onSubmit={handleSubmit}
          onCancel={cancel}
        />

        {showPipeline && <PipelineStatus pipeline={pipeline} />}

        {error && (
          <div
            className="mt-4 px-4 py-3 border text-sm"
            style={{ borderColor: "var(--error)", color: "var(--error)" }}
          >
            {error}
          </div>
        )}

        {result?.markdown && (
          <section className="mt-10">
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
    </main>
  );
}