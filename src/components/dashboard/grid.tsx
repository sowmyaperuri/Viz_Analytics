"use client";

import React, { useState, useEffect, useRef } from "react";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, GripHorizontal, ChevronLeft, Layers } from "lucide-react";
import { useTheme } from "next-themes";
import _ from "lodash";
import { useDatasetStore } from "@/lib/dataset-store";
import { ChartRenderer } from "@/components/dashboard/chart-renderer";
import { getChartData, getMetricValue, filterData } from "@/lib/chart-utils";
import { useAgentStore } from "@/lib/agent-store";
import { ChartInsightPop } from "@/components/dashboard/chart-insight-pop";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface WidgetItem {
    i: string;
    x: number;
    y: number;
    w: number;
    h: number;
    type: string;
    title: string;
    xAxis?: string;
    yAxis?: string;
    zAxis?: string;
    config?: any;
    hierarchy?: string[]; // E.g., ['Year', 'Company', 'Category']
    currentDepth?: number; // 0-indexed
}

interface DashboardGridProps {
    initialLayout?: WidgetItem[];
    onLayoutChange?: (layout: WidgetItem[]) => void;
}

const DynamicGridContent = ({
    layouts,
    onDrop,
    onLayoutChange,
    removeWidget,
    renderChart,
    ResponsiveGridLayout,
    width,
    innerRef,
    filteredDataset,
    onRollUp
}: any) => {
    const { highlightedWidgetIds } = useAgentStore();

    if (!ResponsiveGridLayout) {
        return (
            <div className="flex items-center justify-center h-[400px] border rounded-xl bg-muted/20 animate-pulse">
                <p className="text-muted-foreground">Initializing Grid Engine...</p>
            </div>
        );
    }

    return (
        <div ref={innerRef} className="w-full">
            <ResponsiveGridLayout
                className="layout"
                layouts={layouts}
                breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
                cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
                rowHeight={30}
                isDroppable={true}
                onDrop={onDrop}
                onLayoutChange={(layout: any) => onLayoutChange(layout)}
                draggableHandle=".drag-handle"
                margin={[16, 16]}
                droppingItem={{ i: '__dropping-elem__', w: 6, h: 8 }}
                width={width}
            >
                {layouts.lg.map((item: WidgetItem) => {
                    const isHighlighted = highlightedWidgetIds.includes(item.i);
                    return (
                        <div key={item.i} className={`group relative transition-all duration-500 ${isHighlighted ? 'scale-[1.02] z-10' : ''}`}>
                            <Card className={`h-full w-full flex flex-col glass-card shadow-lg transition-all hover:shadow-xl ${isHighlighted
                                ? 'border-primary shadow-primary/20 ring-2 ring-primary ring-offset-2 ring-offset-background'
                                : 'border-white/10 hover:border-white/20'
                                }`}>
                                <CardHeader className="p-3 pb-0 flex flex-row items-center justify-between space-y-0 shrink-0 h-10">
                                    <div className="flex items-center gap-2 max-w-[70%]">
                                        <div className="drag-handle cursor-grab active:cursor-grabbing p-1 hover:bg-white/10 rounded transition-colors">
                                            <GripHorizontal className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                        <CardTitle className="text-xs font-semibold truncate text-foreground/80" title={item.title}>
                                            {item.title}
                                        </CardTitle>

                                        {item.hierarchy && (
                                            <TooltipProvider>
                                                <Tooltip delayDuration={300}>
                                                    <TooltipTrigger asChild>
                                                        <div className="flex items-center gap-1.5 ml-1">
                                                            <Layers className={cn(
                                                                "h-3 w-3 transition-colors",
                                                                (item.currentDepth || 0) > 0 ? "text-primary" : "text-muted-foreground/40"
                                                            )} />
                                                            {(item.currentDepth || 0) > 0 && (
                                                                <span className="text-[9px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full uppercase tracking-tighter shadow-sm border border-primary/20">
                                                                    Level {item.currentDepth}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent side="bottom" className="text-[10px] p-2 max-w-[200px] glass-card border-primary/20 bg-background/95 backdrop-blur-md">
                                                        <p className="font-bold text-primary mb-1 uppercase tracking-widest text-[8px]">Drill-down Available</p>
                                                        <p className="text-muted-foreground leading-relaxed">
                                                            Click any chart element to explore granular data (e.g., from Years to Months).
                                                        </p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                        <ChartInsightPop
                                            widgetId={item.i}
                                            chartConfig={item}
                                            data={item.xAxis && item.yAxis ? getChartData(filteredDataset, item.xAxis, item.yAxis, item.zAxis, item.type === 'Scatter Chart') : []}
                                            metricValue={
                                                item.type === 'KPI Header' || item.type === 'Metric'
                                                    ? (item.yAxis && filteredDataset ? getMetricValue(filteredDataset, item.yAxis) : item.config?.value)
                                                    : undefined
                                            }
                                        />
                                        {item.hierarchy && (item.currentDepth || 0) > 0 && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 text-primary hover:text-primary hover:bg-primary/10"
                                                onClick={() => onRollUp(item.i)}
                                                title="Roll up"
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => removeWidget(item.i)}
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-1 p-3 pt-2 min-h-0 overflow-visible relative">
                                    {renderChart(item)}
                                </CardContent>
                            </Card>
                        </div>
                    );
                })}
            </ResponsiveGridLayout>
        </div>
    );
};

export function DashboardGrid({ initialLayout, onLayoutChange }: DashboardGridProps) {
    const { datasets, activeDatasetId } = useDatasetStore();
    const activeDataset = datasets.find(d => d.id === activeDatasetId);
    const [activeFilters, setActiveFilters] = useState<{ [key: string]: string[] }>({});

    const handleFilterChange = (key: string, values: string[] | null) => {
        setActiveFilters(prev => {
            const newFilters = { ...prev };
            if (values === null) delete newFilters[key];
            else newFilters[key] = values;
            return newFilters;
        });
    };

    const handleChartClick = (widgetId: string, column: string, value: any) => {
        if (!column || !value) return;

        // 1. Check for Drill-Down (Hierarchical Navigation)
        const widget = layouts.lg.find(w => w.i === widgetId);
        if (widget?.hierarchy && (widget.currentDepth ?? 0) < widget.hierarchy.length - 1) {
            const nextDepth = (widget.currentDepth ?? 0) + 1;
            const nextColumn = widget.hierarchy[nextDepth];

            // Update specific widget xAxis and depth
            setLayouts(prev => ({
                ...prev,
                lg: prev.lg.map(w => w.i === widgetId ? {
                    ...w,
                    xAxis: nextColumn,
                    currentDepth: nextDepth
                } : w)
            }));
        }

        // 2. Global Cross-Filtering (Existing Logic)
        setActiveFilters(prev => {
            const currentValues = prev[column] || [];
            return {
                ...prev,
                [column]: currentValues.includes(value)
                    ? currentValues.filter(v => v !== value)
                    : [...currentValues, value]
            };
        });
    };

    const onRollUp = (widgetId: string) => {
        setLayouts(prev => ({
            ...prev,
            lg: prev.lg.map(w => {
                if (w.i === widgetId && w.hierarchy && (w.currentDepth ?? 0) > 0) {
                    const prevDepth = (w.currentDepth ?? 0) - 1;
                    return {
                        ...w,
                        xAxis: w.hierarchy[prevDepth],
                        currentDepth: prevDepth
                    };
                }
                return w;
            })
        }));
    };

    const filteredDataset = React.useMemo(() => {
        if (!activeDataset) return undefined;
        if (Object.keys(activeFilters).length === 0) return activeDataset;
        return { ...activeDataset, data: filterData(activeDataset.data, activeFilters) };
    }, [activeDataset, activeFilters]);

    const [mounted, setMounted] = useState(false);
    const [layouts, setLayouts] = useState<{ [key: string]: WidgetItem[] }>({ lg: [], md: [], sm: [], xs: [], xxs: [] });
    const [gridKey, setGridKey] = useState(0);
    const [containerWidth, setContainerWidth] = useState(1200);
    const containerRef = useRef<HTMLDivElement>(null);
    const [rglModules, setRglModules] = useState<{ Responsive: any } | null>(null);

    // Sync local layout changes to parent
    const handleLayoutChange = (currentLayout: any[]) => {
        if (!layouts.lg.length) return;

        const newLayout = layouts.lg.map(item => {
            const match = currentLayout.find((l: any) => l.i === item.i);
            if (match) {
                return { ...item, x: match.x, y: match.y, w: match.w, h: match.h };
            }
            return item;
        });

        // Only update if there are actual changes to avoid loops, 
        // though RGL usually only triggers on change.
        // We defer this check to the parent or just pass it up.
        // However, we must update local state 'layouts' too if RGL doesn't do it automatically for controlled components.
        // But here we are somewhat uncontrolled locally. 
        // Actually, we should just notify parent.
        if (initialLayout && onLayoutChange) {
            onLayoutChange(newLayout);
        }
    };

    useEffect(() => {
        setMounted(true);
        import("react-grid-layout").then((mod: any) => {
            const Responsive = mod.Responsive || mod.ResponsiveGridLayout || mod.default;
            if (Responsive) setRglModules({ Responsive });
        });
    }, []);

    useEffect(() => {
        if (initialLayout) {
            setLayouts({
                lg: initialLayout, md: initialLayout, sm: initialLayout, xs: initialLayout, xxs: initialLayout
            });
            setGridKey(prev => prev + 1);
        }
    }, [initialLayout]);

    useEffect(() => {
        if (!mounted || !containerRef.current) return;
        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                if (entry.contentRect.width > 0) setContainerWidth(entry.contentRect.width);
            }
        });
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, [mounted]);

    const handleNativeDrop = (e: React.DragEvent) => {
        e.preventDefault();
        let type = e.dataTransfer?.getData("chartType") || "";
        let title = e.dataTransfer?.getData("chartTitle") || "";
        let xAxis = e.dataTransfer?.getData("xAxis") || "";
        let yAxis = e.dataTransfer?.getData("yAxis") || "";
        let zAxis = e.dataTransfer?.getData("zAxis") || "";
        let hierarchy: string[] | undefined = undefined;
        let config: any = null;

        const configData = e.dataTransfer?.getData("chartConfig");
        if (configData) {
            try {
                config = JSON.parse(configData);
                if (config.hierarchy) hierarchy = config.hierarchy;
            } catch (err) { }
        }

        const hierarchyData = e.dataTransfer?.getData("hierarchy");
        if (hierarchyData) {
            try { hierarchy = JSON.parse(hierarchyData); } catch (err) { }
        }

        try {
            const jsonData = e.dataTransfer?.getData("text/plain");
            if (jsonData) {
                const parsed = JSON.parse(jsonData);
                if (parsed.type) type = parsed.type;
                if (parsed.title) title = parsed.title;
                if (parsed.xAxis) xAxis = parsed.xAxis;
                if (parsed.yAxis) yAxis = parsed.yAxis;
                if (parsed.zAxis) zAxis = parsed.zAxis;
                if (parsed.config) config = parsed.config;
                if (parsed.hierarchy) hierarchy = parsed.hierarchy;
            }
        } catch (err) { }

        if (!type || type === "Unknown") return;

        const maxY = layouts.lg.reduce((max, item) => Math.max(max, item.y + item.h), 0);
        let newX = 0;
        let newY = maxY;

        const newItem: WidgetItem = {
            i: crypto.randomUUID(), x: newX, y: newY,
            w: type === 'Metric' ? 3 : 6, h: type === 'Metric' ? 3 : 8,
            type, title, xAxis: xAxis || undefined, yAxis: yAxis || undefined, zAxis: zAxis || undefined, config: config || undefined,
            hierarchy: hierarchy, currentDepth: 0
        };

        const newLg = [...layouts.lg, newItem];
        setLayouts(prev => ({ ...prev, lg: newLg }));
        onLayoutChange?.(newLg);
    };

    const removeWidget = (id: string) => {
        const newLg = layouts.lg.filter(item => item.i !== id);
        setLayouts(prev => ({ ...prev, lg: newLg }));
        onLayoutChange?.(newLg);
    };

    const renderChart = (item: WidgetItem) => (
        <ChartRenderer
            item={item}
            data={item.xAxis && item.yAxis ? getChartData(filteredDataset, item.xAxis, item.yAxis, item.zAxis, item.type === 'Scatter Chart') : []}
            metricValue={
                item.type === 'KPI Header' || item.type === 'Metric'
                    ? (item.yAxis && filteredDataset ? getMetricValue(filteredDataset, item.yAxis) : item.config?.value)
                    : undefined
            }
            onElementClick={(col, val) => handleChartClick(item.i, col, val)}
        />
    );

    if (!mounted) return <div className="p-10 text-center animate-pulse text-muted-foreground">Mounting Dashboard...</div>;

    return (
        <div ref={containerRef} className="w-full min-h-[800px] relative" onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; }} onDrop={handleNativeDrop}>
            {layouts.lg.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                    <div className="text-center space-y-2 opacity-30 p-6 border-2 border-dashed rounded-xl border-white/10">
                        <p className="font-semibold text-sm">Dashboard is empty</p>
                        <p className="text-xs">Drag and drop charts here</p>
                    </div>
                </div>
            )}

            <DynamicGridContent
                key={`grid-${gridKey}`}
                layouts={layouts}
                onDrop={() => { }}
                onLayoutChange={handleLayoutChange}
                removeWidget={removeWidget}
                renderChart={renderChart}
                ResponsiveGridLayout={rglModules?.Responsive}
                width={containerWidth}
                innerRef={null}
                filteredDataset={filteredDataset}
                onRollUp={onRollUp}
            />
        </div>
    );
}
