"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"; // Assuming we have these or will mock
import { Card } from "@/components/ui/card";
import { useDatasetStore } from "@/lib/dataset-store";
import { LayoutDashboard, Wand2, MousePointerClick, FileSpreadsheet } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

import { TEMPLATES } from "@/lib/templates";

interface DashboardWizardProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (config: { datasetId: string, mode: 'manual' | 'template' | 'auto', templateId?: string }) => void;
}

export function DashboardWizard({ isOpen, onClose, onComplete }: DashboardWizardProps) {
    const { datasets } = useDatasetStore();
    const [step, setStep] = useState(1);
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
    const [selectedMode, setSelectedMode] = useState<'manual' | 'template' | 'auto' | null>(null);
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

    const handleNext = () => {
        console.log("handleNext triggered", { step, selectedDataset, selectedMode, selectedTemplate });
        if (step === 1 && selectedDataset) setStep(2);
        else if (step === 2) {
            console.log("Step 2 - mode:", selectedMode);
            if (selectedMode === 'template') {
                setStep(3);
            } else if (selectedMode) {
                console.log("Calling onComplete with:", { datasetId: selectedDataset!, mode: selectedMode! });
                onComplete({ datasetId: selectedDataset!, mode: selectedMode! });
                onClose();
                reset();
            }
        } else if (step === 3 && selectedTemplate) {
            onComplete({
                datasetId: selectedDataset!,
                mode: 'template',
                templateId: selectedTemplate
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
                                                "p-4 border rounded-lg cursor-pointer transition-all hover:border-primary flex items-start gap-3",
                                                selectedDataset === ds.id ? "bg-primary/10 border-primary ring-1 ring-primary" : "bg-card"
                                            )}
                                        >
                                            <div className="p-2 bg-green-500/10 text-green-500 rounded">
                                                <FileSpreadsheet className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="font-semibold">{ds.name}</div>
                                                <div className="text-xs text-muted-foreground">{ds.columns.length} Columns • {ds.data.length} Rows</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-medium">Choose Creation Mode</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <ModeCard
                                    icon={<MousePointerClick className="h-8 w-8 text-blue-500" />}
                                    title="Manual Drag & Drop"
                                    description="Drag suggested charts onto the canvas to arrange your perfect dashboard."
                                    selected={selectedMode === 'manual'}
                                    onClick={() => setSelectedMode('manual')}
                                />
                                <ModeCard
                                    icon={<LayoutDashboard className="h-8 w-8 text-purple-500" />}
                                    title="Use a Template"
                                    description="Select from pre-built layouts (Sales, Marketing, Finance)."
                                    selected={selectedMode === 'template'}
                                    onClick={() => setSelectedMode('template')}
                                />
                                <ModeCard
                                    icon={<Wand2 className="h-8 w-8 text-amber-500" />}
                                    title="One-Click Auto"
                                    description="AI analyzes your data and generates a complete dashboard instantly."
                                    selected={selectedMode === 'auto'}
                                    onClick={() => setSelectedMode('auto')}
                                />
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-medium">Select a Template</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {TEMPLATES.map(t => (
                                    <div
                                        key={t.id}
                                        onClick={() => setSelectedTemplate(t.id)}
                                        className={cn(
                                            "p-4 border rounded-xl cursor-pointer transition-all hover:shadow-md flex items-start gap-4",
                                            selectedTemplate === t.id ? "bg-primary/5 border-primary ring-1 ring-primary" : "bg-card hover:border-primary/50"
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
                            (step === 2 && !selectedMode) ||
                            (step === 3 && !selectedTemplate)
                        }
                        className="min-w-[120px]"
                    >
                        {step === 1 ? "Next: Choose Mode" : step === 2 && selectedMode === 'template' ? "Next: Select Template" : "Create Dashboard"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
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
