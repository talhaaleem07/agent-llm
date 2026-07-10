// components/history/HistoryPanel.jsx

"use client";

import { useEffect, useState, useImperativeHandle, forwardRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HistoryItem } from "./HistoryItem";
import { PanelLeftClose, PanelLeftOpen, Clock } from "lucide-react";

const STORAGE_KEY = "blog-agent-sidebar-collapsed";

export const HistoryPanel = forwardRef(function HistoryPanel(
  { isRunning = false, isMobile = false, isOpen = true, onClose = () => {} },
  ref
) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEY) === "true";
  });

  // The active item is now derived from the URL itself (/history/[id]),
  // not from client state — this is correct on first load, after a
  // refresh, and when navigating with the browser back/forward buttons.
  const pathname = usePathname();
  const activeId = pathname?.startsWith("/history/")
    ? pathname.slice("/history/".length)
    : null;

  // Expose addItem() so ShellClient can prepend a new generation immediately
  useImperativeHandle(ref, () => ({
    addItem(item) {
      setItems((prev) => {
        // Avoid duplicates if somehow called twice
        if (prev.some((i) => i.id === item.id)) return prev;
        return [item, ...prev];
      });
    },
  }));

  useEffect(() => {
    const controller = new AbortController();

    const loadHistory = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/history", { signal: controller.signal });
        if (!res.ok) {
          let message = "Failed to load history.";
          try {
            const data = await res.json();
            message = data?.error || message;
          } catch {
            // ignore malformed error body
          }
          throw new Error(message);
        }

        const data = await res.json();
        if (!Array.isArray(data)) {
          throw new Error("Unexpected history response.");
        }

        setItems(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Failed to load history.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    return () => controller.abort();
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  };

  if (isMobile) {
    return (
      <aside
        className="flex h-screen w-full max-w-[320px] flex-col border-r overflow-x-hidden"
        style={{
          borderColor: "var(--rule)",
          background: "var(--paper)",
        }}
      >
        <div className="px-3 py-3 border-b flex items-center justify-between shrink-0" style={{ borderColor: "var(--rule)" }}>
          <div className="text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
            history
          </div>
          <button type="button" onClick={onClose} title="Close history" className="p-1 text-sm" style={{ color: "var(--ink-soft)" }}>
            ×
          </button>
        </div>

        {isRunning && (
          <div className="px-3 py-2 text-xs border-b shrink-0" style={{ borderColor: "var(--rule)", color: "var(--accent-bright)" }}>
            Agent is running — history is locked until it finishes.
          </div>
        )}

        <div className="flex-1 overflow-y-auto overflow-x-hidden" style={{ opacity: isRunning ? 0.5 : 1 }}>
          {loading && (
            <p className="text-xs px-3 py-4" style={{ color: "var(--ink-soft)" }}>
              loading…
            </p>
          )}
          {error && (
            <p className="text-xs px-3 py-4" style={{ color: "var(--error)" }}>
              {error}
            </p>
          )}
          {!loading && !error && items.length === 0 && (
            <p className="text-xs px-3 py-4" style={{ color: "var(--ink-soft)" }}>
              No generations yet.
            </p>
          )}
          {items.map((item) => (
            <HistoryItem
              key={item.id}
              item={item}
              isActive={item.id === activeId}
              isLocked={isRunning}
              onDelete={handleDelete}
              isDeleting={deletingId === item.id}
            />
          ))}
        </div>

        {!loading && items.length > 0 && (
          <div className="px-3 py-2 border-t text-xs shrink-0" style={{ borderColor: "var(--rule)", color: "var(--ink-soft)" }}>
            {items.length} blog{items.length !== 1 ? "s" : ""} saved
          </div>
        )}
      </aside>
    );
  }

  // ── Collapsed rail ──────────────────────────────────────────────────────
  if (collapsed) {
    return (
      <aside
        className="flex flex-col items-center border-r py-3 gap-4 h-screen overflow-y-auto"
        style={{
          width: "56px",
          minWidth: "56px",
          borderColor: "var(--rule)",
          background: "var(--paper)",
        }}
      >
        {/* Toggle button */}
        <button
          type="button"
          onClick={toggleCollapsed}
          title="Expand sidebar"
          className="p-1.5"
          style={{ color: "var(--accent)" }}
        >
          <PanelLeftOpen size={16} />
        </button>

        {/* Clock icon — visual hint that this is history */}
        <div style={{ color: "var(--rule)" }}>
          <Clock size={14} />
        </div>

        {/* Dot per item — shows count without text */}
        <div className="flex flex-col gap-1.5 mt-1">
          {items.slice(0, 12).map((item) =>
            isRunning ? (
              <span
                key={item.id}
                title="Agent is running — wait for it to finish"
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: item.id === activeId ? "var(--accent)" : "var(--rule)",
                  display: "block",
                  cursor: "not-allowed",
                  opacity: 0.4,
                }}
              />
            ) : (
              <Link
                key={item.id}
                href={`/history/${item.id}`}
                title={item.title}
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: item.id === activeId ? "var(--accent)" : "var(--rule)",
                  display: "block",
                }}
              />
            )
          )}
        </div>
      </aside>
    );
  }

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete.");
      }

      setItems((prev) => prev.filter((item) => item.id !== id));

      if (activeId === id) {
        router.push("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // ── Expanded panel ──────────────────────────────────────────────────────
  return (
    <aside
      className="flex flex-col border-r h-screen"
      style={{
        width: "280px",
        minWidth: "280px",
        borderColor: "var(--rule)",
        background: "var(--paper)",
      }}
    >
      {/* Header */}
      <div
        className="px-3 py-3 border-b flex items-center justify-between shrink-0"
        style={{ borderColor: "var(--rule)" }}
      >
        <div
          className="text-xs uppercase tracking-widest"
          style={{ color: "var(--accent)" }}
        >
          history
        </div>
        <button
          type="button"
          onClick={toggleCollapsed}
          title="Collapse sidebar"
          className="p-1"
          style={{ color: "var(--ink-soft)" }}
        >
          <PanelLeftClose size={14} />
        </button>
      </div>

      {isRunning && (
        <div
          className="px-3 py-2 text-xs border-b shrink-0"
          style={{ borderColor: "var(--rule)", color: "var(--accent-bright)" }}
        >
          Agent is running — history is locked until it finishes.
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto" style={{ opacity: isRunning ? 0.5 : 1 }}>
        {loading && (
          <p className="text-xs px-3 py-4" style={{ color: "var(--ink-soft)" }}>
            loading…
          </p>
        )}
        {error && (
          <p className="text-xs px-3 py-4" style={{ color: "var(--error)" }}>
            {error}
          </p>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="text-xs px-3 py-4" style={{ color: "var(--ink-soft)" }}>
            No generations yet.
          </p>
        )}
        {items.map((item) => (
          <HistoryItem
            key={item.id}
            item={item}
            isActive={item.id === activeId}
            isLocked={isRunning}
            onDelete={handleDelete}
            isDeleting={deletingId === item.id}
          />
        ))}
      </div>

      {/* Footer count */}
      {!loading && items.length > 0 && (
        <div
          className="px-3 py-2 border-t text-xs shrink-0"
          style={{ borderColor: "var(--rule)", color: "var(--ink-soft)" }}
        >
          {items.length} blog{items.length !== 1 ? "s" : ""} saved
        </div>
      )}
    </aside>
  );
});