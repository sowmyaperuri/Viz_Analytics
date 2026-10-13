"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, X, MessageSquare, Mic, Plus, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Dataset } from "@/lib/dataset-store";
import { WidgetItem } from "@/components/dashboard/grid";
import { useAgentStore } from "@/lib/agent-store";

import { processUserQuery } from "@/lib/agent-engine";
import { SuggestedChart } from "@/lib/chart-discovery";

interface Message {
    id: string;
    role: "user" | "agent";
    text: string;
    timestamp: Date;
    chartProposal?: SuggestedChart; // New: Proposal from AI
}

interface AIAgentOverlayProps {
    dataset?: Dataset;
    currentItems?: WidgetItem[];
    onAddChart?: (item: WidgetItem) => void;
}

export function AIAgentOverlay({ dataset, currentItems, onAddChart }: AIAgentOverlayProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "welcome",
            role: "agent",
            text: "Hello! I'm your Data Co-Pilot. I can help you analyze trends, find outliers, or visualize new data. What would you like to know?",
            timestamp: new Date()
        }
    ]);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom of chat
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const newUserMsg: Message = {
            id: Date.now().toString(),
            role: "user",
            text: inputValue,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, newUserMsg]);
        setInputValue("");
        setIsTyping(true);

        // Process Query via Agent Engine
        const response = await processUserQuery(newUserMsg.text, dataset);

        setTimeout(() => {
            // 1. Handle HIGHLIGHT Intent (UI side)
            if (response.actionType === 'HIGHLIGHT') {
                const keyword = newUserMsg.text.toLowerCase().replace("highlight", "").replace("where is", "").replace("find", "").trim();

                if (keyword && currentItems) {
                    const matches = currentItems.filter(item =>
                        item.title.toLowerCase().includes(keyword) ||
                        item.type.toLowerCase().includes(keyword) ||
                        (item.yAxis && item.yAxis.toLowerCase().includes(keyword))
                    );

                    if (matches.length > 0) {
                        const ids = matches.map(m => m.i);
                        useAgentStore.getState().setHighlightedWidgetIds(ids);
                        setTimeout(() => useAgentStore.getState().clearHighlights(), 5000);

                        const newAgentMsg: Message = {
                            id: (Date.now() + 1).toString(),
                            role: "agent",
                            text: `I've highlighted ${matches.length} chart(s) related to "${keyword}".`,
                            timestamp: new Date()
                        };
                        setMessages(prev => [...prev, newAgentMsg]);
                        setIsTyping(false);
                        return;
                    }
                }
                // Fallback if no matches found, continue to default engine response
            }

            // 2. Handle CREATE_CHART or Default
            const newAgentMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: "agent",
                text: response.text,
                timestamp: new Date(),
                chartProposal: response.chartProposal
            };
            setMessages(prev => [...prev, newAgentMsg]);
            setIsTyping(false);

        }, 1200);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-4 pointer-events-none">
            {/* Chat Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="pointer-events-auto bg-background/80 backdrop-blur-xl border border-primary/20 shadow-2xl rounded-3xl w-[380px] h-[600px] flex flex-col overflow-hidden ring-1 ring-white/10"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-primary/10 bg-primary/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-violet-500 flex items-center justify-center shadow-lg shadow-primary/25">
                                    <Bot className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">Data Co-Pilot</h3>
                                    <div className="flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[10px] text-muted-foreground font-medium">Online & Ready</span>
                                    </div>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-white/10" onClick={() => setIsOpen(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === "user"
                                            ? "bg-primary text-primary-foreground rounded-tr-none"
                                            : "bg-muted/80 backdrop-blur-sm rounded-tl-none border border-border/50"
                                            }`}
                                    >
                                        {msg.text}

                                        {/* Chart Proposal UI */}
                                        {msg.chartProposal && (
                                            <div className="mt-3 p-3 bg-background/50 rounded-xl border border-white/10 flex flex-col gap-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center">
                                                        <LayoutDashboard className="h-4 w-4 text-primary" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-xs font-semibold truncate">{msg.chartProposal.title}</div>
                                                        <div className="text-[10px] text-muted-foreground">{msg.chartProposal.type}</div>
                                                    </div>
                                                </div>
                                                {onAddChart && (
                                                    <Button
                                                        size="sm"
                                                        variant="secondary"
                                                        className="w-full text-xs h-7 mt-1"
                                                        onClick={() => {
                                                            const newItem: WidgetItem = {
                                                                i: msg.chartProposal!.id,
                                                                x: 0,
                                                                y: Infinity, // Put at bottom
                                                                w: 4,
                                                                h: 4,
                                                                title: msg.chartProposal!.title,
                                                                type: msg.chartProposal!.type,
                                                                xAxis: msg.chartProposal!.xAxis,
                                                                yAxis: msg.chartProposal!.yAxis,
                                                            };
                                                            onAddChart(newItem);
                                                        }}
                                                    >
                                                        <Plus className="h-3 w-3 mr-1.5" />
                                                        Add to Dashboard
                                                    </Button>
                                                )}
                                            </div>
                                        )}

                                        <div className={`text-[9px] mt-1 opacity-70 ${msg.role === "user" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-muted/50 p-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
                                        <div className="h-1.5 w-1.5 bg-primary/50 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                        <div className="h-1.5 w-1.5 bg-primary/50 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                        <div className="h-1.5 w-1.5 bg-primary/50 rounded-full animate-bounce" />
                                    </div>
                                </div>
                            )}
                            <div ref={scrollRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-background/50 border-t border-primary/10">
                            {/* Suggestion Chips */}
                            {messages.length === 1 && (
                                <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-none">
                                    <button
                                        onClick={() => setInputValue("Analyze performance trends")}
                                        className="text-[10px] px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-full whitespace-nowrap transition-colors border border-primary/20 font-medium flex items-center gap-1"
                                    >
                                        Analyze Trends
                                    </button>
                                    <button
                                        onClick={() => setInputValue("Show me outliers in Sales")}
                                        className="text-[10px] px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-full whitespace-nowrap transition-colors border border-primary/20 font-medium"
                                    >
                                        Find Outliers
                                    </button>
                                </div>
                            )}

                            <div className="relative flex items-center gap-2">
                                <div className="relative flex-1">
                                    <Input
                                        placeholder="Ask a question about your data..."
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        className="pr-10 bg-muted/30 border-primary/10 hover:border-primary/30 focus-visible:ring-primary/20 rounded-xl h-12 text-sm"
                                    />
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-primary cursor-pointer p-1">
                                        <Mic className="h-4 w-4" />
                                    </div>
                                </div>
                                <Button
                                    size="icon"
                                    className="h-12 w-12 rounded-xl shadow-lg shadow-primary/20 bg-gradient-to-br from-primary to-primary/90 hover:scale-105 transition-all active:scale-95"
                                    onClick={handleSendMessage}
                                    disabled={!inputValue.trim() || isTyping}
                                >
                                    <Send className="h-5 w-5" />
                                </Button>
                            </div>
                            <div className="text-[10px] text-center text-muted-foreground/40 mt-2 font-medium">
                                AI can make mistakes. Verify important info.
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Action Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="pointer-events-auto h-12 w-12 rounded-full bg-primary shadow-lg flex items-center justify-center relative group hover:bg-primary/90 transition-colors border border-white/10"
            >
                {/* Subtle Glow - Toned down */}
                <div className="absolute inset-0 rounded-full bg-primary/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className={`relative z-10 transition-transform duration-300 ${isOpen ? 'rotate-90 scale-0 opacity-0' : 'scale-100 opacity-100'}`}>
                    <MessageSquare className="h-5 w-5 text-primary-foreground" />
                </div>
                {/* Secondary Icon when open */}
                <div className={`absolute z-10 transition-transform duration-300 ${!isOpen ? '-rotate-90 scale-0 opacity-0' : 'scale-100 opacity-100'}`}>
                    <MessageSquare className="h-5 w-5 text-primary-foreground" />
                </div>
            </motion.button>
        </div>
    );
}
