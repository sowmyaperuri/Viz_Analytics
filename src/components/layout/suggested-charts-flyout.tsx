"use client";

import React, { useState } from "react";
import { useDatasetStore } from "@/lib/dataset-store";
import { useUIStore } from "@/lib/ui-store";
import {
    X,
    BarChart3,
    PieChart,
    LineChart,
    Database,
    GripVertical,
    ChevronLeft,
    Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { ChartRenderer } from "@/components/dashboard/chart-renderer";
import { ChartInsightPop } from "@/components/dashboard/chart-insight-pop";
import { getChartData, getMetricValue } from "@/lib/chart-utils";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function SuggestedChartsFlyout() {
    const { suggestedCharts, datasets, activeDatasetId } = useDatasetStore();
    const { isSuggestedChartsOpen, setSuggestedChartsOpen, setSidebarCollapsed } = useUIStore();
    const activeDataset = datasets.find(d => d.id === activeDatasetId);
    const [previewChart, setPreviewChart] = useState<any | null>(null);

    const handleClose = () => {
        setSuggestedChartsOpen(false);
        setSidebarCollapsed(false);
    };

    return (
        <>
            <AnimatePresence>
                {isSuggestedChartsOpen && (
                    <motion.aside
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", damping: 20, stiffness: 100 }}
                        className="fixed left-16 top-0 z-30 h-screen w-80 border-r bg-background/80 backdrop-blur-2xl shadow-2xl flex flex-col pt-16"
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Suggestions</h2>
                            <Button variant="ghost" size="icon" onClick={handleClose} className="h-8 w-8 hover:bg-primary/10">
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {!activeDatasetId ? (
                                <div className="text-center py-10 px-6">
                                    <Database className="h-8 w-8 mx-auto text-muted-foreground/30 mb-3" />
                                    <p className="text-sm text-muted-foreground font-medium">Select a dataset first to see suggestions.</p>
                                </div>
                            ) : suggestedCharts.length === 0 ? (
                                <div className="text-center py-10 px-6">
                                    <BarChart3 className="h-8 w-8 mx-auto text-muted-foreground/30 mb-3" />
                                    <p className="text-sm text-muted-foreground font-medium">No charts found for this dataset.</p>
                                </div>
                            ) : (
                                suggestedCharts.map(chart => (
                                    <DraggableFlyoutItem
                                        key={chart.id}
                                        id={chart.id}
                                        title={chart.title}
                                        type={chart.type}
                                        xAxis={chart.xAxis}
                                        yAxis={chart.yAxis}
                                        zAxis={chart.zAxis}
                                        config={chart.config}
                                        data={getChartData(activeDataset, chart.xAxis || "", chart.yAxis || "", chart.zAxis)}
                                        metricValue={chart.config?.value ?? getMetricValue(activeDataset, chart.yAxis || "")}
                                        tag={chart.tag}
                                        isExpert={chart.isExpert}
                                        onClick={() => setPreviewChart(chart)}
                                        icon={
                                            chart.type === 'Bar Chart' ? <BarChart3 className="h-4 w-4" /> :
                                                chart.type === 'Pie Chart' ? <PieChart className="h-4 w-4" /> :
                                                    chart.type === 'Area Chart' ? <LineChart className="h-4 w-4" /> :
                                                        chart.type === 'Scatter Chart' ? <Database className="h-4 w-4 text-amber-400" /> :
                                                            chart.type === 'Radar Chart' ? <PieChart className="h-4 w-4 text-purple-400" /> :
                                                                chart.type === 'KPI Header' ? <div className="h-4 w-4 font-bold text-xs flex items-center justify-center border rounded">#</div> :
                                                                    <LineChart className="h-4 w-4" />
                                        }
                                    />
                                ))
                            )}
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Preview Modal */}
            <Dialog open={!!previewChart} onOpenChange={(open) => !open && setPreviewChart(null)}>
                <DialogContent className="sm:max-w-[600px] glass-card border-white/10 backdrop-blur-2xl">
                    <DialogHeader>
                        <DialogTitle>{previewChart?.title}</DialogTitle>
                        <DialogDescription>
                            Preview of the {previewChart?.type}. Drag from the flyout panel to add it permanently.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="h-[300px] w-full mt-4 border rounded-xl bg-black/40 overflow-hidden ring-1 ring-white/10 shadow-inner">
                        {previewChart && activeDataset && (
                            <div className="w-full h-full p-4">
                                <ChartRenderer
                                    item={{
                                        i: 'preview',
                                        x: 0, y: 0, w: 1, h: 1,
                                        type: previewChart.type,
                                        title: previewChart.title,
                                        xAxis: previewChart.xAxis,
                                        yAxis: previewChart.yAxis,
                                        zAxis: previewChart.zAxis,
                                        config: previewChart.config
                                    }}
                                    data={getChartData(activeDataset, previewChart.xAxis, previewChart.yAxis, previewChart.zAxis)}
                                    metricValue={previewChart.config?.value ?? getMetricValue(activeDataset, previewChart.yAxis)}
                                />
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

function DraggableFlyoutItem({ id, title, type, icon, xAxis, yAxis, zAxis, config, data, metricValue, tag, isExpert, onClick }: any) {
    const handleDragStart = (e: React.DragEvent) => {
        const payload = JSON.stringify({
            type, title, xAxis, yAxis, zAxis, config,
            hierarchy: config?.hierarchy || config?.suggestedHierarchy || undefined // Use existing hierarchy if available
        });
        e.dataTransfer.setData("text/plain", payload);
        e.dataTransfer.effectAllowed = "copy";
        e.dataTransfer.setData("chartType", type);
        e.dataTransfer.setData("chartTitle", title);
        e.dataTransfer.setData("xAxis", xAxis || "");
        e.dataTransfer.setData("yAxis", yAxis || "");
        e.dataTransfer.setData("zAxis", zAxis || "");
        e.dataTransfer.setData("chartConfig", JSON.stringify(config || {}));

        // Ensure hierarchy is passed as a separate dataTransfer item for extra safety
        if (config?.hierarchy) {
            e.dataTransfer.setData("hierarchy", JSON.stringify(config.hierarchy));
        } else if (xAxis) {
            // Fallback: If no hierarchy in config, maybe we can re-discover it or pass a marker
        }
    };

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/5 cursor-grab active:cursor-grabbing hover:bg-white/10 hover:border-primary/30 transition-all group shadow-sm hover:shadow-primary/5"
        >
            <div
                className="p-2 rounded-lg bg-background shadow-xs border border-white/10 text-muted-foreground group-hover:text-primary group-hover:bg-primary/5 transition-colors cursor-pointer"
                onClick={onClick}
            >
                {icon || <BarChart3 className="h-4 w-4" />}
            </div>

            <div className="flex-1 min-w-0 cursor-pointer" onClick={onClick}>
                <div className="text-xs font-semibold truncate text-foreground/80 group-hover:text-foreground">
                    {title}
                </div>
                {tag && (
                    <div className="flex items-center gap-1 mt-0.5">
                        <span className={cn(
                            "text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                            isExpert
                                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                                : "bg-primary/10 text-primary border border-primary/20"
                        )}>
                            {tag}
                        </span>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
                {config?.hierarchy && (
                    <TooltipProvider>
                        <Tooltip delayDuration={300}>
                            <TooltipTrigger asChild>
                                <div className="p-1 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-all cursor-help">
                                    <Layers className="h-3 w-3" />
                                </div>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="text-[10px] p-2 glass-card border-primary/20 bg-background/95 backdrop-blur-md text-foreground">
                                <p className="font-bold text-primary mb-1 uppercase tracking-widest text-[8px]">Drill-down Ready</p>
                                <p className="text-muted-foreground leading-relaxed">
                                    Explore granular levels after adding this chart.
                                </p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
                <ChartInsightPop
                    widgetId={`flyout-${id}`}
                    chartConfig={{ type, title, xAxis, yAxis, zAxis, config }}
                    data={data || []}
                    metricValue={metricValue || 0}
                />
                <GripVertical className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground/80 cursor-grab" />
            </div>
        </div>
    );
}
