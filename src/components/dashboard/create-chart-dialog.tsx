"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useDatasetStore } from "@/lib/dataset-store";
import { useDashboardStore } from "@/lib/dashboard-store";
import { useUserStore } from "@/lib/user-store";
import { ChartRenderer } from "@/components/dashboard/chart-renderer";
import { getChartData } from "@/lib/chart-utils";
import { BarChart3, LineChart, PieChart, ScatterChart, Activity, Save, LayoutTemplate, MousePointerClick } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

interface CreateChartDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateChartDialog({ open, onOpenChange }: CreateChartDialogProps) {
    const { datasets, activeDatasetId } = useDatasetStore();
    const { addItemToLayout } = useDashboardStore();
    const { userLevel } = useUserStore();
    const activeDataset = datasets.find(d => d.id === activeDatasetId);

    const [chartType, setChartType] = useState<string>("Bar Chart");
    const [xAxis, setXAxis] = useState<string>("");
    const [yAxis, setYAxis] = useState<string>("");
    const [title, setTitle] = useState<string>("");

    // Reset form when opening/changing dataset
    useEffect(() => {
        if (open && activeDataset) {
            // Try to auto-pick reasonable defaults
            const dateCol = activeDataset.columns.find(c => c.toLowerCase().includes('date'));
            // Helper to check if a column looks numeric (by checking first row)
            const isNumeric = (col: string) => {
                const val = activeDataset.data[0]?.[col];
                return val !== undefined && val !== null && !isNaN(Number(val));
            };

            const catCol = activeDataset.columns.find(c => !isNumeric(c));
            const numCol = activeDataset.columns.find(c => isNumeric(c));

            setXAxis(dateCol || catCol || activeDataset.columns[0] || "");
            setYAxis(numCol || activeDataset.columns[1] || activeDataset.columns[0] || "");
            setTitle(`New ${chartType}`);
        }
    }, [open, activeDataset, chartType]);

    const handleAddChart = () => {
        if (!activeDataset) return;
        if (!xAxis || !yAxis) {
            alert("Please select both X and Y axes");
            return;
        }

        addItemToLayout({
            i: crypto.randomUUID(),
            type: chartType,
            title: title || `${chartType} of ${yAxis} by ${xAxis}`,
            xAxis,
            yAxis,
            w: 6,
            h: 4,
            x: 0,
            y: Infinity // GridStack will place it at the bottom
        });

        onOpenChange(false);
    };

    if (!activeDataset) return null;

    const previewItem = {
        id: "preview",
        type: chartType,
        title: title || "Chart Preview",
        xAxis,
        yAxis,
        w: 6,
        h: 4,
        x: 0,
        y: 0
    };

    const columnOptions = activeDataset.columns.map(col => ({ label: col, value: col }));

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[1000px] h-[85vh] flex flex-col gap-0 p-0 overflow-hidden bg-zinc-950/95 border-zinc-800 backdrop-blur-xl ring-1 ring-white/10 shadow-2xl">
                <DialogHeader className="px-6 py-5 border-b border-white/5 bg-zinc-900/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10 ring-1 ring-primary/20">
                            <LayoutTemplate className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-semibold tracking-tight">Create Chart</DialogTitle>
                            <DialogDescription className="text-zinc-400 mt-1">
                                Design visualization from <strong>{activeDataset.name}</strong>
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 flex overflow-hidden">
                    {/* Left Panel: Configuration */}
                    <div className="w-[320px] max-w-[320px] border-r border-white/5 p-6 flex flex-col gap-8 overflow-y-auto bg-zinc-900/30">

                        <div className="space-y-3">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Visualization Type</Label>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { id: "Bar Chart", icon: BarChart3, label: "Bar" },
                                    { id: "Line Chart", icon: LineChart, label: "Line" },
                                    { id: "Area Chart", icon: Activity, label: "Area" },
                                    { id: "Pie Chart", icon: PieChart, label: "Pie" },
                                    { id: "Scatter Chart", icon: ScatterChart, label: "Scatter", isExpert: true },
                                    ...(userLevel === 'expert' ? [{ id: "Radar Chart", icon: PieChart, label: "Radar", isExpert: true }] : [])
                                ].map((type) => (
                                    <Button
                                        key={type.id}
                                        variant={chartType === type.id ? "default" : "outline"}
                                        className={cn(
                                            "justify-start gap-2 h-10 transition-all relative",
                                            chartType === type.id
                                                ? "bg-primary text-primary-foreground shadow-md"
                                                : "border-white/5 hover:bg-white/5 hover:text-white"
                                        )}
                                        onClick={() => setChartType(type.id)}
                                    >
                                        <type.icon className="h-4 w-4" />
                                        <span className="truncate">{type.label}</span>
                                        {type.isExpert && (
                                            <span className="ml-auto text-[7px] font-bold px-1 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                                                EXPERT
                                            </span>
                                        )}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Data Mapping</Label>

                            <div className="space-y-2">
                                <Label className="text-zinc-300">X Axis <span className="text-zinc-500 font-normal">(Category/Time)</span></Label>
                                <Combobox
                                    options={columnOptions}
                                    value={xAxis}
                                    onChange={setXAxis}
                                    placeholder="Select X column..."
                                    className="bg-black/20 border-white/10"
                                    modal
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-zinc-300">Y Axis <span className="text-zinc-500 font-normal">(Metric/Value)</span></Label>
                                <Combobox
                                    options={columnOptions}
                                    value={yAxis}
                                    onChange={setYAxis}
                                    placeholder="Select Y column..."
                                    className="bg-black/20 border-white/10"
                                    modal
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Appearance</Label>
                            <Input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Chart Title..."
                                className="bg-black/20 border-white/10 focus-visible:ring-primary/50"
                            />
                        </div>

                    </div>

                    {/* Right Panel: Preview */}
                    <div className="flex-1 p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black flex flex-col relative">
                        {/* Badges */}
                        <div className="absolute top-6 right-6 flex gap-3 z-10">
                            <div className="flex items-center gap-1.5 bg-zinc-900/80 backdrop-blur border border-white/10 text-xs font-medium px-3 py-1.5 rounded-full text-zinc-400 shadow-sm">
                                <Activity className="h-3.5 w-3.5" /> Live Preview
                            </div>
                            <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary text-xs font-medium px-3 py-1.5 rounded-full animate-pulse shadow-[0_0_15px_-3px_rgba(var(--primary),0.3)]">
                                <MousePointerClick className="h-3.5 w-3.5" /> Drag me
                            </div>
                        </div>

                        {/* Chart Area */}
                        <div className="flex-1 flex items-center justify-center min-h-0">
                            <div
                                className="w-full h-full max-h-[500px] aspect-video border border-white/10 rounded-xl bg-zinc-900/40 backdrop-blur-sm p-6 shadow-2xl cursor-grab active:cursor-grabbing hover:border-primary/30 transition-all duration-300 group relative overflow-hidden ring-1 ring-white/5"
                                draggable
                                onDragStart={(e) => {
                                    const payload = JSON.stringify({
                                        type: chartType,
                                        title: title || `${chartType} of ${yAxis} by ${xAxis}`,
                                        xAxis, yAxis,
                                        config: {}
                                    });
                                    e.dataTransfer.setData("text/plain", payload);
                                    e.dataTransfer.effectAllowed = "copy";
                                    e.dataTransfer.setData("chartType", chartType);
                                    e.dataTransfer.setData("chartTitle", title || `${chartType} of ${yAxis} by ${xAxis}`);
                                    e.dataTransfer.setData("xAxis", xAxis || "");
                                    e.dataTransfer.setData("yAxis", yAxis || "");
                                    e.dataTransfer.setData("chartConfig", JSON.stringify({}));
                                }}
                            >
                                <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                <ChartRenderer
                                    item={previewItem}
                                    data={xAxis && yAxis ? getChartData(activeDataset, xAxis, yAxis) : []}
                                />
                            </div>
                        </div>

                        <div className="mt-8 text-center">
                            <p className="text-zinc-500 text-sm">
                                Tip: You can drag the chart directly onto your dashboard or click "Add to Dashboard" below.
                            </p>
                        </div>
                    </div>
                </div>

                <DialogFooter className="px-6 py-4 border-t border-white/5 bg-zinc-900/50 backdrop-blur">
                    <Button variant="ghost" onClick={() => onOpenChange(false)} className="hover:bg-white/5">Cancel</Button>
                    <Button onClick={handleAddChart} className="gap-2 px-6 shadow-lg shadow-primary/20">
                        <Save className="h-4 w-4" />
                        Add to Dashboard
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
