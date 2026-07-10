// hooks/useBlogAgent.jsx

"use client";

import { useCallback, useRef, useState } from "react";

const NODES = ["plan", "write", "illustrate", "compose"];

function initialPipeline() {
  return NODES.reduce((acc, node) => {
    acc[node] = "idle";
    return acc;
  }, {});
}

// function donePipeline() {
//   return NODES.reduce((acc, node) => {
//     acc[node] = "done";
//     return acc;
//   }, {});
// }

export function useBlogAgent() {
  const [pipeline, setPipeline] = useState(initialPipeline());
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  // const [isRunning, setIsRunning] = useState(false);
  // const [activeId, setActiveId] = useState(null);
  // const abortRef = useRef(null);

  // const reset = useCallback(() => {
  //   setPipeline(initialPipeline());
  //   setResult(null);
  //   setError(null);
  //   setActiveId(null);
  // }, []);
  const [isRunning, setIsRunning] = useState(false);
  const abortRef = useRef(null);

  const reset = useCallback(() => {
    setPipeline(initialPipeline());
    setResult(null);
    setError(null);
  }, []);

  const generate = useCallback(async (title) => {
    if (!title || !title.trim()) {
      setError("Please enter a blog title.");
      return null;
    }

    reset();
    setIsRunning(true);

    const controller = new AbortController();
    abortRef.current = controller;

    let finalResult = null;

    try {
      const response = await fetch("/api/blog/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const text = await response.text().catch(() => "");
        let message = "Failed to start blog generation.";
        try { message = JSON.parse(text)?.message || message; } catch { }
        throw new Error(message);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      const parseEventFrame = (raw) => {
        const lines = raw.split(/\r?\n/);
        const dataLines = lines
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.replace(/^data:\s?/, "").trim());

        if (dataLines.length === 0) return null;

        const payload = dataLines.join("\n").trim();
        if (!payload) return null;

        try {
          return JSON.parse(payload);
        } catch {
          return null;
        }
      };

      const handleEvent = (event) => {
        if (!event) return;

        if (event.type === "node") {
          if (event.status === "start") {
            setPipeline((prev) => ({ ...prev, [event.node]: "running" }));
          } else {
            setPipeline((prev) => ({
              ...prev,
              [event.node]: event.status === "error" ? "error" : "done",
            }));
          }
          if (event.status === "error" && event.payload?.message) {
            setError(event.payload.message);
          }
        } else if (event.type === "final") {
          setResult(event.state);
          finalResult = { state: event.state, id: event.id ?? null };
        } else if (event.type === "error") {
          setError(event.message || "Blog generation failed.");
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let boundary = buffer.indexOf("\n\n");
        while (boundary >= 0) {
          const frame = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          handleEvent(parseEventFrame(frame));
          boundary = buffer.indexOf("\n\n");
        }
      }

      if (buffer.trim()) {
        handleEvent(parseEventFrame(buffer));
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Something went wrong.");
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
    }

    return finalResult;
  }, [reset]);

  /**
   * Restore a past generation from the DB into UI state.
   * Called when the user clicks an item in HistoryPanel.
   *
   * @param {object} row — full generation row from GET /api/history/:id
   */
  //   const loadFromHistory = useCallback((row) => {
  //     reset();
  //     setActiveId(row.id);
  //     setPipeline(donePipeline());
  //     setResult({
  //       title: row.title,
  //       subtitle: row.subtitle,
  //       tone: row.tone,
  //       tags: row.tags,
  //       sections: row.sections,
  //       markdown: row.markdown,
  //       palette: row.palette,
  //       eyebrow: row.eyebrow,
  //       imageUrl: row.imageUrl,
  //       wordCount: row.wordCount,
  //       readingTime: row.readingTime,
  //     });
  //   }, [reset]);

  //   const cancel = useCallback(() => {
  //     abortRef.current?.abort();
  //     setIsRunning(false);
  //   }, []);

  //   return {
  //     pipeline,
  //     result,
  //     error,
  //     isRunning,
  //     activeId,
  //     generate,
  //     cancel,
  //     reset,
  //     loadFromHistory,
  //   };
  // }
  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setIsRunning(false);
  }, []);

  return {
    pipeline,
    result,
    error,
    isRunning,
    generate,
    cancel,
    reset,
  };
}