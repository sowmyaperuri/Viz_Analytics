"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"; // Assuming we have these or will mock
import { Card } from "@/components/ui/card";
import { useDatasetStore } from "@/lib/dataset-store";
import { LayoutDashboard, MousePointerClick, FileSpreadsheet, Eye } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/lib/user-store";
import { Dataset } from "@/lib/dataset-store";
import { DatasetPreview } from "./dataset-preview";

import { TEMPLATES } from "@/lib/templates";

interface DashboardWizardProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (config: { datasetId: string, mode: 'manual' | 'template' | 'auto', templateId?: string, config?: { metrics: string[], dimensions: string[] } }) => void;
}

export function DashboardWizard({ isOpen, onClose, onComplete }: DashboardWizardProps) {
    const { datasets } = useDatasetStore();
    const { userLevel } = useUserStore();
    const [step, setStep] = useState(1);
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
    const [selectedMode, setSelectedMode] = useState<'manual' | 'template' | 'auto' | null>('auto');
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
    const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
    const [selectedDimensions, setSelectedDimensions] = useState<string[]>([]);
    const [previewDataset, setPreviewDataset] = useState<Dataset | null>(null);

    const handleNext = () => {
        console.log("handleNext triggered", { step, selectedDataset, selectedMode, selectedTemplate });
        if (step === 1 && selectedDataset) setStep(2);
        else if (step === 2) {
            setStep(3);
        }
        else if (step === 3) {
            if (selectedMode === 'template' && !selectedTemplate) return; // Guard for template selection

            onComplete({
                datasetId: selectedDataset!,
                mode: selectedMode!,
                templateId: selectedMode === 'template' ? selectedTemplate! : undefined,
                config: { metrics: selectedMetrics, dimensions: selectedDimensions }
            });
            onClose();
            reset();
        }
    };


    const reset = () => {
        setTimeout(() => {
            setStep(1);
            setSelectedDataset(null);
            setSelectedMode(null);
            setSelectedTemplate(null);
            setSelectedMetrics([]);
            setSelectedDimensions([]);
        }, 500);
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-background/95 backdrop-blur-xl border-white/10">
                {/* Header */}
                <div className="p-6 border-b flex justify-between items-center shrink-0">
                    <div>
                        <DialogTitle className="text-2xl font-bold">Create New Dashboard</DialogTitle>
                        <p className="text-muted-foreground">Step {step} of 3</p>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 overflow-y-auto flex-1">
                    {step === 1 && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-medium">Select a Dataset</h3>
                            {datasets.length === 0 ? (
                                <div className="text-center p-10 border-2 border-dashed rounded-lg">
                                    <p className="text-muted-foreground">No datasets uploaded.</p>
                                    <Button variant="link" className="mt-2 text-primary" onClick={onClose}>
                                        Go to Upload Page
                                    </Button>
                                    {/* Link needs to be handled via router generally, or just close modal */}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {datasets.map(ds => (
                                        <div
                                            key={ds.id}
                                            onClick={() => setSelectedDataset(ds.id)}
                                            className={cn(
                                                "p-4 border rounded-lg cursor-pointer transition-all hover:border-primary flex items-start gap-3 relative group",
                                                selectedDataset === ds.id ? "bg-primary/10 border-primary ring-1 ring-primary" : "bg-card"
                                            )}
                                        >
                                            <div className="p-2 bg-green-500/10 text-green-500 rounded">
                                                <FileSpreadsheet className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-semibold">{ds.name}</div>
                                                <div className="text-xs text-muted-foreground">{ds.columns.length} Columns • {ds.data.length} Rows</div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setPreviewDataset(ds);
                                                }}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {step === 2 && (() => {
                        const currentDataset = datasets.find(d => d.id === selectedDataset);
                        const numericCols = currentDataset?.columns.filter(c => {
                            const val = currentDataset?.data[0][c];
                            return !isNaN(Number(val));
                        }) || [];
                        const categoricalCols = currentDataset?.columns.filter(c => {
                            const val = currentDataset?.data[0][c];
                            return isNaN(Number(val));
                        }) || [];

                        const allMetricsSelected = numericCols.length > 0 && numericCols.every(c => selectedMetrics.includes(c));
                        const allDimensionsSelected = categoricalCols.length > 0 && categoricalCols.every(c => selectedDimensions.includes(c));

                        return (
                            <div className="space-y-6">
                                <h3 className="text-xl font-medium">Configure Your Data</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => {
                                                        if (allMetricsSelected) setSelectedMetrics([]);
                                                        else setSelectedMetrics(numericCols);
                                                    }}
                                                    className={cn(
                                                        "w-5 h-5 rounded border flex items-center justify-center transition-all hover:border-primary",
                                                        allMetricsSelected ? "bg-primary border-primary shadow-sm" : "border-muted-foreground bg-transparent"
                                                    )}
                                                    title={allMetricsSelected ? "Deselect All" : "Select All Metrics"}
                                                >
                                                    {allMetricsSelected && <MousePointerClick className="w-3.5 h-3.5 text-white" />}
                                                </button>
                                                <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest cursor-pointer select-none" onClick={() => {
                                                    if (allMetricsSelected) setSelectedMetrics([]);
                                                    else setSelectedMetrics(numericCols);
                                                }}>
                                                    Key Metrics (Y-Axis)
                                                </label>
                                            </div>
                                            <span className="text-xs text-muted-foreground">{selectedMetrics.length} selected</span>
                                        </div>
                                        <div className="border rounded-lg p-2 max-h-[300px] overflow-y-auto space-y-1 bg-muted/20">
                                            {numericCols.map(col => (
                                                <div
                                                    key={col}
                                                    className={cn(
                                                        "flex items-center p-2 rounded cursor-pointer transition-colors text-sm",
                                                        selectedMetrics.includes(col) ? "bg-primary/20 text-primary font-medium" : "hover:bg-muted"
                                                    )}
                                                    onClick={() => {
                                                        if (selectedMetrics.includes(col)) {
                                                            setSelectedMetrics(prev => prev.filter(m => m !== col));
                                                        } else {
                                                            setSelectedMetrics(prev => [...prev, col]);
                                                        }
                                                    }}
                                                >
                                                    <div className={cn("w-4 h-4 rounded border mr-3 flex items-center justify-center transition-colors shadow-sm", selectedMetrics.includes(col) ? "bg-primary border-primary" : "border-muted-foreground")}>
                                                        {selectedMetrics.includes(col) && <MousePointerClick className="w-3 h-3 text-white" />}
                                                    </div>
                                                    {col}
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-xs text-muted-foreground">Select columns containing numbers (e.g. Sales, Profit).</p>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => {
                                                        if (allDimensionsSelected) setSelectedDimensions([]);
                                                        else setSelectedDimensions(categoricalCols);
                                                    }}
                                                    className={cn(
                                                        "w-5 h-5 rounded border flex items-center justify-center transition-all hover:border-purple-500",
                                                        allDimensionsSelected ? "bg-purple-500 border-purple-500 shadow-sm" : "border-muted-foreground bg-transparent"
                                                    )}
                                                    title={allDimensionsSelected ? "Deselect All" : "Select All Dimensions"}
                                                >
                                                    {allDimensionsSelected && <MousePointerClick className="w-3.5 h-3.5 text-white" />}
                                                </button>
                                                <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest cursor-pointer select-none" onClick={() => {
                                                    if (allDimensionsSelected) setSelectedDimensions([]);
                                                    else setSelectedDimensions(categoricalCols);
                                                }}>
                                                    Dimensions (X-Axis)
                                                </label>
                                            </div>
                                            <span className="text-xs text-muted-foreground">{selectedDimensions.length} selected</span>
                                        </div>
                                        <div className="border rounded-lg p-2 max-h-[300px] overflow-y-auto space-y-1 bg-muted/20">
                                            {categoricalCols.map(col => (
                                                <div
                                                    key={col}
                                                    className={cn(
                                                        "flex items-center p-2 rounded cursor-pointer transition-colors text-sm",
                                                        selectedDimensions.includes(col) ? "bg-purple-500/20 text-purple-500 font-medium" : "hover:bg-muted"
                                                    )}
                                                    onClick={() => {
                                                        if (selectedDimensions.includes(col)) {
                                                            setSelectedDimensions(prev => prev.filter(d => d !== col));
                                                        } else {
                                                            setSelectedDimensions(prev => [...prev, col]);
                                                        }
                                                    }}
                                                >
                                                    <div className={cn("w-4 h-4 rounded border mr-3 flex items-center justify-center transition-colors shadow-sm", selectedDimensions.includes(col) ? "bg-purple-500 border-purple-500" : "border-muted-foreground")}>
                                                        {selectedDimensions.includes(col) && <MousePointerClick className="w-3 h-3 text-white" />}
                                                    </div>
                                                    {col}
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-xs text-muted-foreground">Select categorical columns (e.g. Date, Region, Product).</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })()}
                    {step === 3 && (
                        <div className="space-y-8">
                            <div className="space-y-6">
                                <h3 className="text-xl font-medium">Choose Creation Mode</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <ModeCard
                                        icon={<LayoutDashboard className="h-8 w-8 text-amber-500" />}
                                        title="Automated Generation"
                                        description="Automated analysis of your data to generate a complete dashboard instantly."
                                        selected={selectedMode === 'auto'}
                                        onClick={() => setSelectedMode('auto')}
                                    />
                                    {userLevel !== 'beginner' && (
                                        <>
                                            <ModeCard
                                                icon={<LayoutDashboard className="h-8 w-8 text-purple-500" />}
                                                title="Use a Template"
                                                description="Select from pre-built layouts (Sales, Marketing, Finance)."
                                                selected={selectedMode === 'template'}
                                                onClick={() => setSelectedMode('template')}
                                            />
                                            <ModeCard
                                                icon={<MousePointerClick className="h-8 w-8 text-blue-500" />}
                                                title="Manual Drag & Drop"
                                                description="Drag suggested charts onto the canvas to arrange your perfect dashboard."
                                                selected={selectedMode === 'manual'}
                                                onClick={() => setSelectedMode('manual')}
                                            />
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Conditional Template Selection Selection */}
                            <AnimatePresence>
                                {selectedMode === 'template' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="space-y-6 pt-6 border-t"
                                    >
                                        <h3 className="text-xl font-medium">Select a Template</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
                                            {TEMPLATES.map(t => (
                                                <div
                                                    key={t.id}
                                                    onClick={() => setSelectedTemplate(t.id)}
                                                    className={cn(
                                                        "p-4 border rounded-xl cursor-pointer transition-all hover:shadow-md flex items-start gap-4",
                                                        selectedTemplate === t.id ? "bg-primary/5 border-primary ring-1 ring-primary" : "bg-card hover:border-primary/50 shadow-sm"
                                                    )}
                                                >
                                                    <div className="p-3 bg-secondary rounded-lg">
                                                        <LayoutDashboard className="h-6 w-6 text-primary" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-semibold">{t.name}</h4>
                                                        <p className="text-sm text-muted-foreground mt-1">{t.description}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t bg-secondary/10 flex justify-end gap-3 shrink-0">
                    {step > 1 && <Button variant="outline" onClick={() => setStep(step - 1)}>Back</Button>}
                    <Button
                        onClick={handleNext}
                        disabled={
                            (step === 1 && !selectedDataset) ||
                            (step === 2 && (selectedMetrics.length === 0 && selectedDimensions.length === 0)) ||
                            (step === 3 && (!selectedMode || (selectedMode === 'template' && !selectedTemplate)))
                        }
                        className="min-w-[120px]"
                    >
                        {step === 1 ? "Next: Configure Data" : step === 2 ? "Next: Choose Mode" : "Create Dashboard"}
                    </Button>
                </div>
            </DialogContent>
            <DatasetPreview
                dataset={previewDataset}
                isOpen={!!previewDataset}
                onClose={() => setPreviewDataset(null)}
            />
        </Dialog >
    );
}

function ModeCard({ icon, title, description, selected, onClick }: any) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "p-6 border rounded-xl cursor-pointer transition-all hover:shadow-lg flex flex-col gap-4 relative overflow-hidden",
                selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "bg-card hover:border-primary/50"
            )}
        >
            <div className="absolute top-0 right-0 p-10 bg-gradient-to-br from-white/5 to-transparent rounded-full -mr-10 -mt-10" />
            <div className="p-3 bg-background rounded-lg border w-fit shadow-sm z-10">
                {icon}
            </div>
            <div className="z-10">
                <h4 className="font-bold text-lg mb-2">{title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    {description}
                </p>
            </div>
        </div>
    )
}
