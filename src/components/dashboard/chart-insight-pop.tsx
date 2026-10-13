"use client";

import React, { useState } from "react";
import { useAgentStore } from "@/lib/agent-store";
import { getChartExplanation } from "@/lib/agent-engine";
import { useUserStore } from "@/lib/user-store";
import { Info, Loader2, AlertCircle, TrendingUp, Zap, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface ChartInsightPopProps {
    widgetId: string;
    chartConfig: any;
    data: any[];
    metricValue?: number;
}

export function ChartInsightPop({ widgetId, chartConfig, data, metricValue }: ChartInsightPopProps) {
    const { chartExplanations, setChartExplanation } = useAgentStore();
    const { userLevel } = useUserStore();
    const explanation = chartExplanations[widgetId];
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const handleOpenChange = async (open: boolean) => {
        setIsOpen(open);
        if (open && !explanation && !isLoading) {
            setIsLoading(true);
            try {
                const insight = await getChartExplanation(chartConfig, data, metricValue, false, userLevel);
                setChartExplanation(widgetId, insight);
            } catch (error) {
                console.error("Insight error:", error);
            }
            setIsLoading(false);
        }
    };

    return (
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <button
                    className="p-1.5 rounded-full cursor-help transition-all duration-300 hover:bg-primary/10 hover:text-primary outline-none"
                    onMouseEnter={() => handleOpenChange(true)}
                    onMouseLeave={() => handleOpenChange(false)}
                >
                    <Info className="h-4 w-4" />
                </button>
            </PopoverTrigger>

            <PopoverContent
                side="top"
                align="end"
                sideOffset={12}
                className={cn(
                    "p-5 rounded-2xl glass-card shadow-2xl z-[100] backdrop-blur-xl border-white/10 transition-all",
                    userLevel === 'expert' ? "w-96 border-amber-500/20" : "w-80 border-primary/20"
                )}
                onMouseEnter={() => setIsOpen(true)}
                onMouseLeave={() => setIsOpen(false)}
            >
                {/* Status Header */}
                <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                        {userLevel === 'expert' ? (
                            <Zap className="h-4 w-4 text-amber-400" />
                        ) : userLevel === 'medium' ? (
                            <TrendingUp className="h-4 w-4 text-blue-400" />
                        ) : (
                            <Info className="h-4 w-4 text-primary" />
                        )}
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                            {userLevel === 'expert' ? 'Quantitative Analysis' : 'Insight Panel'}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className={cn(
                            "text-[8px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter border",
                            userLevel === 'expert' ? "bg-amber-500/10 text-amber-400 border-amber-500/30" :
                            userLevel === 'medium' ? "bg-blue-500/10 text-blue-400 border-blue-500/30" :
                            "bg-green-500/10 text-green-400 border-green-500/30"
                        )}>
                            {userLevel}
                        </span>
                        {explanation?.isLocal && (
                            <span className="text-[8px] bg-secondary px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter text-muted-foreground border border-white/5">
                                Local
                            </span>
                        )}
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center gap-3 py-4">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground animate-pulse">Running data analysis...</span>
                    </div>
                ) : !explanation ? (
                    <div className="flex items-center gap-2 py-2 text-muted-foreground">
                        <AlertCircle className="h-4 w-4" />
                        <span className="text-xs">Connecting to AI...</span>
                    </div>
                ) : (
                    <div className="space-y-3.5 animate-in fade-in zoom-in-95 duration-200">
                        {/* Statistical metrics grid for Expert mode */}
                        {userLevel === 'expert' && (explanation.cagr || explanation.volatility) && (
                            <div className="grid grid-cols-2 gap-2">
                                {explanation.cagr && (
                                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                                        <span className="text-[9px] font-bold uppercase tracking-wider block text-emerald-400/80">CAGR Growth</span>
                                        <span className="text-xs font-bold">{explanation.cagr}</span>
                                    </div>
                                )}
                                {explanation.volatility && (
                                    <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300">
                                        <span className="text-[9px] font-bold uppercase tracking-wider block text-blue-400/80">Volatility (Spread)</span>
                                        <span className="text-xs font-bold">{explanation.volatility}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Anomaly Detection Banner for Expert mode */}
                        {userLevel === 'expert' && explanation.anomalies && (
                            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                                <div>
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 block">Outlier / Anomaly Flag</span>
                                    <p className="text-[11px] text-zinc-300 leading-snug">{explanation.anomalies}</p>
                                </div>
                            </div>
                        )}

                        <div>
                            <h4 className="text-[11px] uppercase font-bold text-muted-foreground/60 mb-1 flex items-center gap-1.5">
                                Overview
                            </h4>
                            <p className="text-xs leading-relaxed text-foreground font-medium">
                                {explanation.summary}
                            </p>
                        </div>

                        <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                            <h4 className="text-[11px] uppercase font-bold text-primary mb-1">
                                {userLevel === 'expert' ? 'Strategic Intelligence' : 'Discovery'}
                            </h4>
                            <p className="text-[12px] leading-relaxed text-foreground/90 font-semibold border-l-2 border-primary pl-2">
                                {explanation.insight}
                            </p>
                        </div>

                        {/* Prediction / Forecast for Expert mode */}
                        {userLevel === 'expert' && explanation.prediction && (
                            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-purple-400 block mb-0.5">Forecast Projection</span>
                                <p className="text-[11px] text-zinc-300 leading-snug">{explanation.prediction}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Triangle below the panel */}
                <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-[#1e293b]/50 backdrop-blur-xl border-r border-b border-primary/20 rotate-45" />
            </PopoverContent>
        </Popover>
    );
}
