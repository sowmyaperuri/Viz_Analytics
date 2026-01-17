"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
    BarChart3,
    LayoutDashboard,
    Database,
    Settings,
    PieChart,
    LineChart,
    Plus,
    GripVertical,
    Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDatasetStore } from "@/lib/dataset-store";
import { useDashboardStore } from "@/lib/dashboard-store";
import { useSearchParams } from "next/navigation";

interface SidebarProps {
    userRole: string;
}

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { ChartRenderer } from "@/components/dashboard/chart-renderer";
import { getChartData, getMetricValue } from "@/lib/chart-utils";
import { WidgetItem } from "@/components/dashboard/grid";

function NavItem({ href, icon, label, active, onDelete }: any) {
    return (
        <div className="relative group w-full">
            <Link href={href} className={cn("block", active && "pointer-events-none")}>
                <Button variant={active ? "secondary" : "ghost"} className={cn("w-full justify-start gap-3 pr-10", active && "bg-secondary")}>
                    {React.cloneElement(icon, { className: "h-4 w-4" })}
                    <span className="truncate">{label}</span>
                </Button>
            </Link>
            {onDelete && (
                <button
                    onClick={onDelete}
                    className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-red-500 hover:bg-background/80 backdrop-blur-sm rounded-md transition-all z-20 cursor-pointer"
                    title="Delete Dashboard"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            )}
        </div>
    )
}

export function Sidebar({ userRole }: SidebarProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { suggestedCharts, datasets, activeDatasetId } = useDatasetStore();
    const { savedDashboards, deleteDashboard } = useDashboardStore();
    const activeDataset = datasets.find(d => d.id === activeDatasetId);

    // Preview Modal State
    const [previewChart, setPreviewChart] = useState<any | null>(null);
    // Delete Confirmation State
    const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);

    const handlePreview = (chart: any) => {
        setPreviewChart(chart);
    };

    const confirmDelete = () => {
        if (deleteConfirmationId) {
            deleteDashboard(deleteConfirmationId);
            setDeleteConfirmationId(null);
        }
    };

    return (
        <>
            <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-background/50 backdrop-blur-xl transition-all flex flex-col">
                {/* Header ... */}
                <div className="flex h-16 items-center px-6 border-b shrink-0">
                    <div className="flex items-center gap-2 font-bold text-xl text-primary">
                        <BarChart3 className="h-6 w-6" />
                        <span>Analytica</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {/* Main Navigation ... */}
                    <div className="space-y-1">
                        <h3 className="text-xs font-medium text-muted-foreground px-2 mb-2 uppercase tracking-widest">Platform</h3>
                        <NavItem href="/dashboard" icon={<LayoutDashboard />} label="Dashboard" active={pathname === "/dashboard"} />
                        <NavItem href="/dashboard/datasets" icon={<Database />} label="Datasets" active={pathname === "/dashboard/datasets"} />
                        <NavItem href="/dashboard/settings" icon={<Settings />} label="Settings" active={pathname === "/dashboard/settings"} />
                    </div>

                    {/* Saved Dashboards List */}
                    <div className="space-y-1">
                        <div className="flex items-center justify-between px-2 text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1 mt-4">
                            <span>Saved Dashboards</span>
                            <Link href="/dashboard" className="cursor-pointer hover:text-primary" title="Create New">
                                <Plus className="h-3 w-3" />
                            </Link>
                        </div>
                        {savedDashboards.length === 0 ? (
                            <div className="px-2 text-xs text-muted-foreground italic">No saved dashboards</div>
                        ) : (
                            savedDashboards.map(d => (
                                <NavItem
                                    key={d.id}
                                    href={`/dashboard?id=${d.id}`}
                                    icon={<LayoutDashboard />}
                                    label={d.name}
                                    active={searchParams?.get("id") === d.id}
                                    onDelete={(e: React.MouseEvent) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setDeleteConfirmationId(d.id);
                                    }}
                                />
                            ))
                        )}
                    </div>

                    {/* Saved Charts (Draggable) */}
                    {userRole !== 'viewer' && (
                        <div className="space-y-3 mt-6">
                            <div className="flex items-center justify-between px-2 text-xs font-medium text-muted-foreground uppercase tracking-widest">
                                <span>Suggested Charts</span>
                            </div>

                            {suggestedCharts.length === 0 ? (
                                <div className="px-2 text-xs text-muted-foreground">
                                    No charts yet. Create a New Dashboard to discover charts from your data.
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {suggestedCharts.map(chart => (
                                        <DraggableChartItem
                                            key={chart.id}
                                            title={chart.title}
                                            type={chart.type}
                                            xAxis={chart.xAxis}
                                            yAxis={chart.yAxis}
                                            config={chart.config} // Pass config for drag-and-drop
                                            onClick={() => handlePreview(chart)}
                                            icon={
                                                chart.type === 'Bar Chart' ? <BarChart3 className="h-4 w-4" /> :
                                                    chart.type === 'Pie Chart' ? <PieChart className="h-4 w-4" /> :
                                                        chart.type === 'Area Chart' ? <LineChart className="h-4 w-4" /> :
                                                            chart.type === 'Scatter Chart' ? <Database className="h-4 w-4" /> : // Placeholder
                                                                chart.type === 'Radar Chart' ? <PieChart className="h-4 w-4" /> : // Placeholder
                                                                    <LineChart className="h-4 w-4" />
                                            }
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </aside>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteConfirmationId} onOpenChange={(open) => !open && setDeleteConfirmationId(null)}>
                <DialogContent className="sm:max-w-[400px] bg-background border-white/10">
                    <DialogHeader>
                        <DialogTitle>Delete Dashboard?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this dashboard? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteConfirmationId(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Preview Modal */}
            <Dialog open={!!previewChart} onOpenChange={(open) => !open && setPreviewChart(null)}>
                <DialogContent className="sm:max-w-[600px] glass-card border-white/10">
                    <DialogHeader>
                        <DialogTitle>{previewChart?.title}</DialogTitle>
                        <DialogDescription>
                            Preview of the {previewChart?.type} based on your data. Drag from sidebar to add to dashboard.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="h-[300px] w-full mt-4 border rounded-lg bg-black/20 overflow-hidden" style={{ minWidth: 100, minHeight: 100 }}>
                        {previewChart && (
                            <div className="w-full h-full">
                                <ChartRenderer
                                    item={{
                                        i: 'preview',
                                        x: 0, y: 0, w: 1, h: 1, // Dummy layout values
                                        type: previewChart.type,
                                        title: previewChart.title,
                                        xAxis: previewChart.xAxis,
                                        yAxis: previewChart.yAxis,
                                        zAxis: previewChart.zAxis,
                                        config: previewChart.config // CRITICAL: Pass config for KPI cards!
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

// ... NavItem ...

interface DraggableChartItemProps {
    title: string;
    type: string;
    icon?: React.ReactNode;
    xAxis?: string;
    yAxis?: string;
    config?: any; // New prop for KPI values
    onClick?: () => void;
}

function DraggableChartItem({ title, type, icon, xAxis, yAxis, config, onClick }: DraggableChartItemProps) {
    const handleDragStart = (e: React.DragEvent) => {
        // RGL requires text/plain to detect external drops
        e.dataTransfer.setData("text/plain", JSON.stringify({ type, title, xAxis, yAxis, config })); // Include config
        e.dataTransfer.effectAllowed = "copy";

        // Also set individual keys for compatibility
        e.dataTransfer.setData("chartType", type);
        e.dataTransfer.setData("chartTitle", title);
        if (xAxis) e.dataTransfer.setData("xAxis", xAxis);
        if (yAxis) e.dataTransfer.setData("yAxis", yAxis);
        if (config) e.dataTransfer.setData("chartConfig", JSON.stringify(config)); // Explicitly set config
    };

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            onClick={onClick}
            className="flex items-center gap-3 p-3 rounded-md border border-dashed border-muted-foreground/50 bg-secondary/10 cursor-grab active:cursor-grabbing hover:bg-secondary hover:border-primary/50 transition-colors group"
        >
            <div className="p-2 rounded bg-background shadow-sm border text-muted-foreground group-hover:text-primary transition-colors">
                {icon || <LayoutDashboard className="h-4 w-4" />}
            </div>
            <div className="text-sm font-medium flex-1 truncate">{title}</div>
            <GripVertical className="ml-auto h-4 w-4 text-muted-foreground/50 group-hover:text-foreground/80" />
        </div>
    );
}
