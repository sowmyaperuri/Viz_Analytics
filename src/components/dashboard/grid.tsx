"use client";

import React, { useState, useEffect, useRef } from "react";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, GripHorizontal } from "lucide-react";
import { useTheme } from "next-themes";
import _ from "lodash";
import { useDatasetStore } from "@/lib/dataset-store";
import { ChartRenderer } from "@/components/dashboard/chart-renderer";
import { getChartData, getMetricValue, filterData } from "@/lib/chart-utils";
import { FilterBar } from "@/components/dashboard/filter-bar";

// Define the Props interface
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
    config?: any; // New prop for KPI values
}

interface DashboardGridProps {
    initialLayout?: WidgetItem[];
}

// Create a component that wraps the RGL logic to be dynamically imported
const DynamicGridContent = ({
    layouts,
    onDrop,
    removeWidget,
    renderChart,
    ResponsiveGridLayout,
    width,
    innerRef
}: any) => {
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
                draggableHandle=".drag-handle"
                margin={[16, 16]}
                droppingItem={{ i: '__dropping-elem__', w: 6, h: 8 }}
                width={width}
            >
                {layouts.lg.map((item: WidgetItem) => (
                    <div key={item.i} className="group relative">
                        <Card className="h-full w-full overflow-hidden flex flex-col glass-card border-white/10 shadow-lg transition-all hover:shadow-xl hover:border-white/20">
                            <CardHeader className="p-3 pb-0 flex flex-row items-center justify-between space-y-0 shrink-0 h-10">
                                <div className="flex items-center gap-2 max-w-[80%]">
                                    <div className="drag-handle cursor-grab active:cursor-grabbing p-1 hover:bg-white/10 rounded transition-colors">
                                        <GripHorizontal className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <CardTitle className="text-xs font-semibold truncate text-foreground/80" title={item.title}>{item.title}</CardTitle>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => removeWidget(item.i)}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </CardHeader>
                            <CardContent className="flex-1 p-3 pt-2 min-h-0 overflow-hidden relative">
                                {renderChart(item)}
                            </CardContent>
                        </Card>
                    </div>
                ))}
            </ResponsiveGridLayout>
        </div>
    );
};

// The Main Exported Component
export function DashboardGrid({ initialLayout }: DashboardGridProps) {
    const { datasets, activeDatasetId } = useDatasetStore();
    const activeDataset = datasets.find(d => d.id === activeDatasetId);    // Filter State
    const [activeFilters, setActiveFilters] = useState<{ [key: string]: string[] }>({});

    const handleFilterChange = (key: string, values: string[] | null) => {
        setActiveFilters(prev => {
            const newFilters = { ...prev };
            if (values === null) {
                delete newFilters[key];
            } else {
                newFilters[key] = values;
            }
            return newFilters;
        });
    };

    // Handle Click for Drill-down
    const handleChartClick = (column: string, value: any) => {
        if (!column || !value) return;

        setActiveFilters(prev => {
            const currentValues = prev[column] || [];
            // Toggle logic: if already selected, remove it. If not, add it.
            // Actually, usually drill down implies "Focus on this".
            // Let's make it additive for now to allow multi-select via clicks?
            // Or simple toggle.
            if (currentValues.includes(value)) {
                return {
                    ...prev,
                    [column]: currentValues.filter(v => v !== value)
                };
            } else {
                return {
                    ...prev,
                    [column]: [...currentValues, value]
                };
            }
        });
    };

    // Derived Filtered Data
    const filteredDataset = React.useMemo(() => {
        if (!activeDataset) return undefined;
        if (Object.keys(activeFilters).length === 0) return activeDataset;

        const filtered = filterData(activeDataset.data, activeFilters);
        return {
            ...activeDataset,
            data: filtered
        };
    }, [activeDataset, activeFilters]);






    const [mounted, setMounted] = useState(false);
    const [layouts, setLayouts] = useState<{ [key: string]: WidgetItem[] }>({ lg: [], md: [], sm: [], xs: [], xxs: [] });
    const [gridKey, setGridKey] = useState(0);
    const [containerWidth, setContainerWidth] = useState(1200);
    const containerRef = useRef<HTMLDivElement>(null);

    // State to hold the loaded RGL modules
    const [rglModules, setRglModules] = useState<{ Responsive: any } | null>(null);

    useEffect(() => {
        setMounted(true);

        // Dynamically load RGL on mount
        import("react-grid-layout").then((mod: any) => {
            const Responsive = mod.Responsive || mod.ResponsiveGridLayout || mod.default?.Responsive || mod.default?.ResponsiveGridLayout || mod.default;

            if (Responsive) {
                setRglModules({ Responsive });
            } else {
                console.error("Failed to find RGL Responsive component", { mod });
            }
        }).catch(err => {
            console.error("Failed to load grid layout", err);
        });
    }, []);

    // Effect to handle initial layout updates
    useEffect(() => {
        if (initialLayout && initialLayout.length > 0) {
            setLayouts({
                lg: initialLayout,
                md: initialLayout,
                sm: initialLayout,
                xs: initialLayout,
                xxs: initialLayout
            });
            setGridKey(prev => prev + 1);
        } else if (initialLayout && initialLayout.length === 0) {
            // Explicitly clear layout if needed
            setLayouts({ lg: [], md: [], sm: [], xs: [], xxs: [] });
            setGridKey(prev => prev + 1);
        }
    }, [initialLayout]);

    // Handle width tracking manually to replace missing WidthProvider
    useEffect(() => {
        if (!mounted || !containerRef.current) return;

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                if (entry.contentRect.width > 0) {
                    setContainerWidth(entry.contentRect.width);
                }
            }
        });

        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, [mounted]);


    const onDrop = (layout: any[], layoutItem: any, _event: DragEvent) => {
        const type = _event.dataTransfer?.getData("chartType") || "Unknown";
        const title = _event.dataTransfer?.getData("chartTitle") || "New Chart";
        const xAxis = _event.dataTransfer?.getData("xAxis");
        const yAxis = _event.dataTransfer?.getData("yAxis");

        const newItem: WidgetItem = {
            i: crypto.randomUUID(),
            x: layoutItem.x,
            y: layoutItem.y,
            w: type === 'Metric' ? 3 : 6,
            h: type === 'Metric' ? 3 : 8,
            type,
            title,
            xAxis: xAxis || undefined,
            yAxis: yAxis || undefined
        };

        setLayouts(prev => ({
            ...prev,
            lg: [...prev.lg, newItem]
        }));
    };

    const removeWidget = (id: string) => {
        setLayouts(prev => ({
            ...prev,
            lg: prev.lg.filter(item => item.i !== id)
        }));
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
            onElementClick={handleChartClick}
        />
    );

    // Native drop handler for external drops
    const handleNativeDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();

        let type = e.dataTransfer?.getData("chartType") || "";
        let title = e.dataTransfer?.getData("chartTitle") || "";
        let xAxis = e.dataTransfer?.getData("xAxis") || "";
        let yAxis = e.dataTransfer?.getData("yAxis") || "";
        let config: any = null;

        const configData = e.dataTransfer?.getData("chartConfig");
        if (configData) {
            try {
                config = JSON.parse(configData);
            } catch (err) {
                console.error("Failed to parse dropped config", err);
            }
        }

        if (!type) {
            try {
                const jsonData = e.dataTransfer?.getData("text/plain");
                if (jsonData) {
                    const parsed = JSON.parse(jsonData);
                    type = parsed.type || "Unknown";
                    title = parsed.title || "New Chart";
                    xAxis = parsed.xAxis || "";
                    yAxis = parsed.yAxis || "";
                    config = parsed.config || null;
                }
            } catch (err) { }
        }

        if (!type || type === "Unknown") return;

        // Smart Layout Placement: Try to fill rows (2 charts per row for lg breakpoint)
        // 1. Find the true bottom of the layout
        const maxY = layouts.lg.reduce((max, item) => Math.max(max, item.y + item.h), 0);

        // 2. Check if there's space on the last "row" level
        // We consider the "last row" to be any items that might share the top edge at maxY - (standard height)
        // Actually, simpler: just count charts and alternate X. 
        // Valid for standard 6-unit wide charts on 12-unit grid.

        // Robust approach: Find first available 6x8 slot from top? No, auto-append is better.
        // Let's check the bottom-most items.

        let newX = 0;
        let newY = maxY;

        // Simple column toggling for standard charts
        if (type !== 'Metric') {
            // Find items that end at maxY
            const bottomItems = layouts.lg.filter(i => (i.y + i.h) === maxY);
            // If we have a bottom item that ends at x=6, and we want to add a w=6 item, it fits at x=6?
            // Actually, if a bottom item starts at x=0 and has w=6, then x=6 is free.
            const leftItem = bottomItems.find(i => i.x === 0 && i.w === 6);
            const rightItem = bottomItems.find(i => i.x === 6 && i.w === 6);

            if (leftItem && !rightItem) {
                newX = 6;
                newY = leftItem.y; // Same row
            }
        }

        const newItem: WidgetItem = {
            i: crypto.randomUUID(),
            x: newX,
            y: newY,
            w: type === 'Metric' ? 3 : 6,
            h: type === 'Metric' ? 3 : 8,
            type,
            title,
            xAxis: xAxis || undefined,
            yAxis: yAxis || undefined,
            config: config || undefined
        };

        setLayouts(prev => ({
            ...prev,
            lg: [...prev.lg, newItem]
        }));
    };

    if (!mounted) return <div className="p-10 text-center animate-pulse text-muted-foreground">Mounting Dashboard...</div>;

    return (
        <div
            ref={containerRef}
            className="w-full min-h-[800px] relative"
            onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
            }}
            onDrop={handleNativeDrop}
        >

            {activeDataset && (
                <div className="mb-4 px-1">
                    <FilterBar
                        columns={activeDataset.columns}
                        data={activeDataset.data}
                        activeFilters={activeFilters}
                        onFilterChange={handleFilterChange}
                    />
                </div>
            )}
            {layouts.lg.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                    <div className="text-center space-y-2 opacity-50 p-6 border-2 border-dashed rounded-xl border-white/10">
                        <p className="font-semibold text-lg">Empty Canvas</p>
                        <p className="max-w-xs mx-auto">Drag items from the sidebar suggested charts to start building your dashboard.</p>
                    </div>
                </div>
            )}

            <DynamicGridContent
                key={`grid-${gridKey}`}
                layouts={layouts}
                onDrop={onDrop}
                removeWidget={removeWidget}
                renderChart={renderChart}
                ResponsiveGridLayout={rglModules?.Responsive}
                width={containerWidth}
                innerRef={null} // Ref is already handled in wrapper
            />
        </div>
    );
}
