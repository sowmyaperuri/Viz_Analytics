"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { PlusCircle, Save, Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardGrid, WidgetItem } from "@/components/dashboard/grid";
import { DashboardWizard } from "@/components/dashboard/dashboard-wizard";
import { useDatasetStore } from "@/lib/dataset-store";
import { useDashboardStore, SavedDashboard } from "@/lib/dashboard-store";
import { discoverCharts } from "@/lib/chart-discovery";
import { TEMPLATES, recommendTemplate } from "@/lib/templates";
import { SaveDashboardDialog } from "@/components/dashboard/save-dialog";
import { exportAsJson, exportAsImage, exportAsPDF } from "@/lib/export-utils";
import { useSearchParams } from "next/navigation";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DashboardPage() {
    const [wizardOpen, setWizardOpen] = useState(false);
    const [saveDialogOpen, setSaveDialogOpen] = useState(false);
    const [gridItems, setGridItems] = useState<WidgetItem[]>([]); // New state for grid layout
    const [currentDashboardName, setCurrentDashboardName] = useState<string>("");

    const searchParams = useSearchParams();
    const { datasets, setSuggestedCharts, setActiveDataset, activeDatasetId } = useDatasetStore();
    const { saveDashboard, getDashboard } = useDashboardStore();

    // Load dashboard if ID is present
    useEffect(() => {
        const id = searchParams.get("id");
        if (id) {
            const dashboard = getDashboard(id);
            if (dashboard) {
                setGridItems(dashboard.layout);
                setCurrentDashboardName(dashboard.name);
                if (dashboard.datasetId) {
                    setActiveDataset(dashboard.datasetId);
                }
            }
        }
    }, [searchParams, getDashboard, setActiveDataset]);

    // NEW: Auto-discover charts when Active Dataset changes (or is already set)
    useEffect(() => {
        if (activeDatasetId) {
            const dataset = datasets.find(d => d.id === activeDatasetId);
            if (dataset) {
                const suggestions = discoverCharts(dataset);
                setSuggestedCharts(suggestions);
            }
        }
    }, [activeDatasetId, datasets, setSuggestedCharts]);

    const handleWizardComplete = ({ datasetId, mode, templateId }: any) => {
        const dataset = datasets.find(d => d.id === datasetId);
        if (!dataset) return;

        setActiveDataset(datasetId);

        // 1. Discover Charts (always good to have suggestion in sidebar)
        const suggestions = discoverCharts(dataset);
        setSuggestedCharts(suggestions);

        // 2. Handle Modes
        if (mode === 'auto') {
            // Smart Recommendation
            const recommended = recommendTemplate(dataset);
            const layout = recommended.layout(dataset);
            setGridItems(layout);
        } else if (mode === 'template' && templateId) {
            const template = TEMPLATES.find(t => t.id === templateId);
            if (template) {
                const layout = template.layout(dataset);
                setGridItems(layout);
            }
        } else {
            setGridItems([]); // Manual mode starts empty
        }
    };

    const handleSaveDashboard = (name: string, description: string) => {
        if (!activeDatasetId) return;

        const newDashboard: SavedDashboard = {
            id: crypto.randomUUID(),
            name,
            description,
            datasetId: activeDatasetId,
            layout: gridItems,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        saveDashboard(newDashboard);
        setCurrentDashboardName(name);
        // Could show a success toast here
    };

    const handleExportJson = () => {
        const exportData = {
            name: currentDashboardName || "Untitled Dashboard",
            layout: gridItems,
            datasetId: activeDatasetId,
            exportedAt: new Date().toISOString()
        };
        exportAsJson(exportData, currentDashboardName || "dashboard_export");
    };

    const handleExportImage = () => {
        exportAsImage("dashboard-export-container", currentDashboardName || "dashboard");
    };

    const handleExportPDF = () => {
        exportAsPDF("dashboard-export-container", currentDashboardName || "dashboard");
    };

    const handleShare = async () => {
        const shareData = {
            title: currentDashboardName || 'Analytica Dashboard',
            text: 'Check out this analysis dashboard!',
            url: window.location.href
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                console.log('Error sharing:', err);
            }
        } else {
            // Fallback: Copy to clipboard
            navigator.clipboard.writeText(JSON.stringify(gridItems, null, 2));
            alert("Dashboard configuration copied to clipboard!");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        {currentDashboardName || "Overview"}
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Welcome back to your analytics workspace.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSaveDialogOpen(true)} disabled={gridItems.length === 0}>
                        <Save className="mr-2 h-4 w-4" />
                        Save
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" disabled={gridItems.length === 0}>
                                <Download className="mr-2 h-4 w-4" />
                                Export
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Export Options</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={handleExportJson}>
                                Export as JSON
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={handleExportImage}>
                                Export as Image (PNG)
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={handleExportPDF}>
                                Export as PDF
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button variant="outline" size="sm" onClick={handleShare} disabled={gridItems.length === 0}>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share
                    </Button>
                    <Button onClick={() => setWizardOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Dashboard
                    </Button>
                </div>
            </div>

            <div id="dashboard-export-container" className="bg-background">
                <DashboardGrid initialLayout={gridItems} />
            </div>

            <DashboardWizard
                isOpen={wizardOpen}
                onClose={() => setWizardOpen(false)}
                onComplete={handleWizardComplete}
            />

            <SaveDashboardDialog
                open={saveDialogOpen}
                onOpenChange={setSaveDialogOpen}
                onSave={handleSaveDashboard}
                defaultName={currentDashboardName}
            />
        </div >
    );
}

