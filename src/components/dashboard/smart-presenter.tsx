"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
// ... imports


import { WidgetItem } from "./grid";
import { ChartRenderer } from "./chart-renderer";
import { generateInsight } from "@/lib/narrative-engine";
import { getChartData, getMetricValue } from "@/lib/chart-utils";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight, Play, Pause, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Dataset } from "@/lib/dataset-store";

interface SmartPresenterProps {
    isOpen: boolean;
    onClose: () => void;
    items: WidgetItem[];
    data: any[]; // The filtered data currently shown on dashboard
    dataset: Dataset; // For metadata like columns
}

export function SmartPresenter({ isOpen, onClose, items, data, dataset }: SmartPresenterProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);

    const [preparedSlides, setPreparedSlides] = useState<any[]>([]);
    const [isPreparing, setIsPreparing] = useState(true);

    // Filter to only chart items (skip simple text if any, usually all are widgets)
    const slides = useMemo(() => items.filter(i => i.type !== 'Unknown'), [items]);
    const currentSlideConfig = preparedSlides[currentIndex];

    // PRE-CALCULATION EFFECT
    useEffect(() => {
        if (!isOpen) {
            setPreparedSlides([]); // Clear specific memory when closed
            setIsPreparing(true);
            return;
        }

        // Delay slightly to allow UI to open before heavy calculation freezes it momentarily
        const timer = setTimeout(() => {
            console.log("Starting Pre-calculation for slides...");
            const start = performance.now();

            const prepared = slides.map(slide => {
                // 1. Transform Data
                const cData = getChartData(
                    { ...dataset, data },
                    slide.xAxis || "",
                    slide.yAxis || "",
                    slide.zAxis,
                    slide.type === 'Scatter Chart'
                );

                // 2. Metric Value
                const mVal = (slide.type === 'Metric' || slide.type === 'KPI Header')
                    ? getMetricValue({ ...dataset, data }, slide.yAxis || "")
                    : 0;

                // 3. Narrative
                const narr = generateInsight(slide, { ...dataset, data }, mVal);

                return {
                    ...slide,
                    _preparedData: cData,
                    _preparedMetric: mVal,
                    _preparedNarrative: narr
                };
            });

            setPreparedSlides(prepared);
            setIsPreparing(false);
            console.log(`Pre-calculation done in ${(performance.now() - start).toFixed(2)}ms`);
        }, 100);

        return () => clearTimeout(timer);
    }, [isOpen, dataset, data, slides]);

    // Auto-Play Logic - REMOVED per user request
    // We keep the state but don't run the interval.
    // Ideally we remove isPlaying, progress state entirely if not used.
    // For minimal diff, we just remove the effect logic or comment it out.
    // But let's do a cleaner cleanup.

    const handleNext = useCallback(() => {
        if (isPreparing) return;
        setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, [isPreparing, slides.length]);

    const handlePrev = useCallback(() => {
        if (isPreparing) return;
        setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    }, [isPreparing, slides.length]);

    // Keyboard Navigation
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight") handleNext();
            if (e.key === "ArrowLeft") handlePrev();
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, handleNext, handlePrev, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] bg-background/95 backdrop-blur-md flex flex-col animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border/40">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 bg-primary/20 rounded-md flex items-center justify-center text-primary font-bold">
                        {currentIndex + 1}
                    </div>
                    <div className="flex flex-col">
                        <h2 className="text-lg font-semibold tracking-tight">Data Story</h2>
                        <span className="text-xs text-muted-foreground">{slides.length} Slides</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* Play Controls Removed */}
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X className="h-6 w-6" />
                    </Button>
                </div>
            </div>

            {/* Progress Bar Removed */}

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                <AnimatePresence mode="wait">
                    {/* LOADING STATE */}
                    {isPreparing ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex-1 flex flex-col items-center justify-center gap-4"
                        >
                            <div className="h-12 w-12 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
                            <p className="text-muted-foreground font-medium animate-pulse">Analyzing Data & Generating Insights...</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={currentSlideConfig.i}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.4 }}
                            className="flex-1 flex flex-col md:flex-row w-full h-full p-6 md:p-10 gap-8"
                        >
                            {/* Left: Chart Stage */}
                            <div className="flex-[2] bg-card border rounded-3xl shadow-2xl p-6 relative flex flex-col">
                                <h1 className="text-3xl font-bold mb-2">{currentSlideConfig.title}</h1>
                                <p className="text-muted-foreground mb-6">{currentSlideConfig.type}</p>
                                <div className="flex-1 w-full h-full min-h-0">
                                    <ChartRenderer
                                        item={currentSlideConfig}
                                        data={currentSlideConfig._preparedData}
                                        metricValue={currentSlideConfig._preparedMetric}
                                    />
                                </div>
                            </div>

                            {/* Right: Narrative Panel */}
                            <div className="flex-1 flex flex-col justify-center">
                                <div className="space-y-6">
                                    <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10">
                                        <h3 className="flex items-center gap-2 text-xl font-semibold text-primary mb-4">
                                            <Info className="h-5 w-5" />
                                            Insight
                                        </h3>
                                        <p className="text-lg leading-relaxed text-foreground/90 font-medium">
                                            "{currentSlideConfig._preparedNarrative}"
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Analysis</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 bg-muted/50 rounded-xl">
                                                <span className="text-xs text-muted-foreground">Metric</span>
                                                <p className="font-mono font-bold">{currentSlideConfig.yAxis || "N/A"}</p>
                                            </div>
                                            <div className="p-4 bg-muted/50 rounded-xl">
                                                <span className="text-xs text-muted-foreground">Dimension</span>
                                                <p className="font-mono font-bold">{currentSlideConfig.xAxis || "Total"}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer / Controls */}
            <div className="p-6 flex justify-center items-center gap-8">
                <Button variant="outline" size="lg" className="rounded-full px-8" onClick={handlePrev} disabled={isPreparing}>
                    <ChevronLeft className="mr-2 h-5 w-5" /> Previous
                </Button>
                <div className="text-sm font-medium text-muted-foreground">
                    {isPreparing ? "Preparing..." : `Slide ${currentIndex + 1} of ${slides.length}`}
                </div>
                <Button variant="outline" size="lg" className="rounded-full px-8" onClick={handleNext} disabled={isPreparing}>
                    Next <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
            </div>
        </div>
    );
}
