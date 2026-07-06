// components/shellClient.jsx

"use client";

import { createContext, useContext, useRef } from "react";
import { useBlogAgent } from "../hooks/useBlogAgent";
import { HistoryPanel } from "./history/HistoryPanel";

// ── Agent context — lets page.jsx reach useBlogAgent without prop drilling ──
const AgentContext = createContext(null);

export function useAgent() {
    const ctx = useContext(AgentContext);
    if (!ctx) throw new Error("useAgent must be used inside ShellClient");
    return ctx;
}

export function ShellClient({ children }) {
    const agent = useBlogAgent();
    const panelRef = useRef(null);

    // When a generation finishes, prepend the new item into the sidebar list
    // immediately without waiting for a /api/history refetch.
    const generate = async (title) => {
        const final = await agent.generate(title);
        if (final?.id && final?.state) {
            panelRef.current?.addItem({
                id: final.id,
                title: final.state.title,
                subtitle: final.state.subtitle,
                eyebrow: final.state.eyebrow,
                tone: final.state.tone,
                tags: final.state.tags,
                imageUrl: final.state.imageUrl,
                wordCount: final.state.wordCount,
                readingTime: final.state.readingTime,
                createdAt: new Date().toISOString(),
            });
        }
    };

    return (
        <AgentContext.Provider value={{ ...agent, generate }}>
            <div className="flex h-screen overflow-hidden">
                <HistoryPanel
                    ref={panelRef}
                    isRunning={agent.isRunning}
                />
                <div className="flex-1 min-w-0 h-screen overflow-y-auto">
                    {children}
                </div>
            </div>
        </AgentContext.Provider>
    );
}