// components/shellClient.jsx

"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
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
    const [showHistory, setShowHistory] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const mq = window.matchMedia("(max-width: 767px)");
        const update = () => {
            setIsMobile(mq.matches);
            if (!mq.matches) setShowHistory(false);
        };

        update();

        if (typeof mq.addEventListener === "function") {
            mq.addEventListener("change", update);
            return () => mq.removeEventListener("change", update);
        }

        mq.addListener(update);
        return () => mq.removeListener(update);
    }, []);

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

    const handleToggleHistory = () => {
        try {
            setShowHistory((prev) => !prev);
        } catch (err) {
            console.error("[shellClient] toggleHistory failed", err);
        }
    };

    return (
        <AgentContext.Provider value={{ ...agent, generate, toggleHistory: handleToggleHistory, isHistoryOpen: showHistory, isMobile }}>
            <div className="flex h-screen overflow-hidden">
                {!isMobile && (
                    <HistoryPanel
                        ref={panelRef}
                        isRunning={agent.isRunning}
                    />
                )}

                {isMobile && showHistory && (
                    <>
                        <div
                            className="fixed inset-0 z-40 bg-black/20 md:hidden"
                            onClick={() => setShowHistory(false)}
                        />
                        <div className="fixed inset-y-0 left-0 z-50 w-full max-w-[320px]">
                            <HistoryPanel
                                ref={panelRef}
                                isRunning={agent.isRunning}
                                isMobile={true}
                                onClose={() => setShowHistory(false)}
                            />
                        </div>
                    </>
                )}

                <div className="flex-1 min-w-0 h-screen overflow-hidden">
                    {children}
                </div>
            </div>
        </AgentContext.Provider>
    );
}