"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog"; // We will need to install radix-ui dialog or build a simple one. 
// I'll build a simple custom one to avoid installing many Shadcn deps if not critical, 
// BUT for a "Premium" feel, Radix is better. 
// Given the user wants "Premium", I'll implement a clean logical component and likely styling it carefully.
// Actually, for speed and quality, I'll simulate a Modal using fixed positioning and framer-motion since I have that installed.

import { motion, AnimatePresence } from "framer-motion";
import { X, BarChart3, PieChart, LineChart, Activity } from "lucide-react";
import { useDatasetStore } from "@/lib/dataset-store";
import { Card } from "@/components/ui/card";

interface ChartBuilderProps {
    isOpen: boolean;
    onClose: () => void;
    onAddChart: (config: any) => void;
}

export function ChartBuilder({ isOpen, onClose, onAddChart }: ChartBuilderProps) {
    const { datasets, activeDatasetId } = useDatasetStore();
    const activeDataset = datasets.find(d => d.id === activeDatasetId);

    const [chartType, setChartType] = useState<string>("Bar Chart");
    const [xAxis, setXAxis] = useState<string>("");
    const [yAxis, setYAxis] = useState<string>("");
    const [title, setTitle] = useState("");

    const handleAdd = () => {
        if (!title) {
            alert("Please enter a chart title");
            return;
        }
        if (!activeDataset) {
            alert("Please select a dataset first");
            return;
        }

        onAddChart({
            type: chartType,
            title: title,
            datasetId: activeDataset.id,
            xAxis,
            yAxis,
        });
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="w-full max-w-lg bg-background border rounded-xl shadow-2xl overflow-hidden"
                    >
                        <div className="flex items-center justify-between p-4 border-b">
                            <h2 className="text-lg font-semibold">Create New Chart</h2>
                            <Button variant="ghost" size="icon" onClick={onClose}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Dataset Selection */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Active Dataset</label>
                                <div className="p-3 border rounded-md bg-secondary/20 text-sm">
                                    {activeDataset ? activeDataset.name : (
                                        <span className="text-destructive">No dataset selected. Go to Datasets page.</span>
                                    )}
                                </div>
                            </div>

                            {/* Chart Title */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Chart Title</label>
                                <input
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="e.g. Monthly Revenue"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>

                            {/* Chart Type */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Visualization Type</label>
                                <div className="grid grid-cols-4 gap-2">
                                    <ChartTypeBtn type="Bar Chart" icon={<BarChart3 />} selected={chartType} onClick={setChartType} />
                                    <ChartTypeBtn type="Line Chart" icon={<LineChart />} selected={chartType} onClick={setChartType} />
                                    <ChartTypeBtn type="Pie Chart" icon={<PieChart />} selected={chartType} onClick={setChartType} />
                                    <ChartTypeBtn type="Area Chart" icon={<Activity />} selected={chartType} onClick={setChartType} />
                                </div>
                            </div>

                            {/* Data Mapping */}
                            {activeDataset && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">X-Axis (Category)</label>
                                        <select
                                            className="w-full p-2 border rounded-md bg-background text-sm"
                                            value={xAxis}
                                            onChange={(e) => setXAxis(e.target.value)}
                                        >
                                            <option value="">Select Column</option>
                                            {activeDataset.columns.map(col => (
                                                <option key={col} value={col}>{col}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Y-Axis (Value)</label>
                                        <select
                                            className="w-full p-2 border rounded-md bg-background text-sm"
                                            value={yAxis}
                                            onChange={(e) => setYAxis(e.target.value)}
                                        >
                                            <option value="">Select Column</option>
                                            {activeDataset.columns.map(col => (
                                                <option key={col} value={col}>{col}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 p-4 border-t bg-secondary/10">
                            <Button variant="outline" onClick={onClose}>Cancel</Button>
                            <Button onClick={handleAdd} disabled={!activeDataset}>Create Chart</Button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

function ChartTypeBtn({ type, icon, selected, onClick }: any) {
    return (
        <button
            className={
                `flex flex-col items-center justify-center gap-1 p-3 rounded-lg border transition-all text-xs font-medium
        ${selected === type ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-secondary'}
      `}
            onClick={() => onClick(type)}
        >
            {icon}
            <span>{type.split(' ')[0]}</span>
        </button>
    )
}
