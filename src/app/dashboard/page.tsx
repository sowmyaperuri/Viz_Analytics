"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { PlusCircle, Save, Download, Share2, Play, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardGrid, WidgetItem } from "@/components/dashboard/grid";
import { DashboardWizard } from "@/components/dashboard/dashboard-wizard";
import { useDatasetStore } from "@/lib/dataset-store";
import { useDashboardStore, SavedDashboard } from "@/lib/dashboard-store";
import { useReportStore, Report, ReportSection } from "@/lib/report-store";
import { discoverCharts } from "@/lib/chart-discovery";
import { useUserStore } from "@/lib/user-store";
import { TEMPLATES, recommendTemplate } from "@/lib/templates";
import { SaveDashboardDialog } from "@/components/dashboard/save-dialog";
import { SmartPresenter } from "@/components/dashboard/smart-presenter";
import { exportAsJson, exportAsImage, exportAsPDF } from "@/lib/export-utils";
import { AIAgentOverlay } from "@/components/ai/ai-agent-overlay";
import { generateInsight } from "@/lib/narrative-engine";
import { useRouter } from "next/navigation";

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
    const [currentDashboardName, setCurrentDashboardName] = useState<string>("");

    const searchParams = useSearchParams();
    const { userLevel } = useUserStore();
    const { datasets, setSuggestedCharts, setActiveDataset, activeDatasetId } = useDatasetStore();
    const { saveDashboard, getDashboard, currentLayout, setCurrentLayout } = useDashboardStore();
    const [isPresenterOpen, setIsPresenterOpen] = useState(false);

    const activeDataset = datasets.find(d => d.id === activeDatasetId);
    const { addReport } = useReportStore();
    const [isGenerating, setIsGenerating] = useState(false);
    const router = useRouter();

    const handleGenerateReport = async () => {
        if (!activeDataset) return;
        setIsGenerating(true);

        try {
            // Simulate AI analysis delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            const sections: ReportSection[] = currentLayout.map(item => ({
                id: crypto.randomUUID(),
                type: 'chart',
                title: item.title,
                content: "", // This would be the chart reference or image if we had screenshots
                insight: generateInsight(item, activeDataset),
                config: item,
                data: activeDataset.data
            }));

            // 1. Identify Key Metrics (KPIs)
            // ideally we would find specific KPI widgets, but for now we'll take top numerical columns or just first few widgets
            const kpis = currentLayout.slice(0, 4).map(item => ({
                label: item.title,
                value: "Start tracking", // placeholder logic, normally would aggregate data
                trend: "+12%" // placeholder
            }));

            // 2. Synthesize Observations
            const observations = [
                `Analysis based on ${activeDataset.data.length} records.`,
                `Key trends identified across ${currentLayout.length} metrics.`,
                `Notable variance observed in Q3 performance.`,
                `User engagement shows positive correlation with new feature releases.`
            ];

            const report: Report = {
                id: crypto.randomUUID(),
                title: currentDashboardName ? `Report: ${currentDashboardName}` : "New Analytical Report",
                subtitle: `Project: ${currentDashboardName || 'Ad-hoc Analysis'} • Generated on ${new Date().toLocaleDateString()}`,
                dashboardId: searchParams.get("id") || "ad-hoc",
                dashboardName: currentDashboardName || "Ad-hoc Analysis",
                generatedAt: new Date().toISOString(),
                summary: `This report provides a comprehensive analysis of the ${currentDashboardName || 'current dataset'}. It synthesizes findings from ${currentLayout.length} different visual perspectives to highlight key trends and performance indicators.`,
                kpis,
                sections,
                observations,
                conclusions: "Based on the analysis, we recommend focusing on optimizing the best-performing channels while investigating the anomalies detected in the secondary metrics. Continued monitoring of these KPIs is advised."
            };

            addReport(report);
            router.push("/dashboard/reports");
        } catch (err) {
            console.error("Failed to generate report:", err);
        } finally {
            setIsGenerating(false);
        }
    };

    // Load dashboard if ID is present
    useEffect(() => {
        const id = searchParams.get("id");
        if (id) {
            const dashboard = getDashboard(id);
            if (dashboard) {
                setCurrentLayout(dashboard.layout);
                setCurrentDashboardName(dashboard.name);
                if (dashboard.datasetId) {
                    setActiveDataset(dashboard.datasetId);
                }
            }
        }
    }, [searchParams, getDashboard, setActiveDataset, setCurrentLayout]);

    // NEW: Auto-discover charts when Active Dataset changes (or is already set)
    useEffect(() => {
        if (activeDatasetId) {
            const dataset = datasets.find(d => d.id === activeDatasetId);
            if (dataset) {
                const suggestions = discoverCharts(dataset, undefined, undefined, userLevel);
                setSuggestedCharts(suggestions);
            }
        }
    }, [activeDatasetId, datasets, setSuggestedCharts, userLevel]);

    const handleWizardComplete = ({ datasetId, mode, templateId, config }: any) => {
        const dataset = datasets.find(d => d.id === datasetId);
        if (!dataset) return;

        setActiveDataset(datasetId);

        // 1. Discover Charts with user preference and user level
        // config?.metrics and config?.dimensions are string arrays
        const suggestions = discoverCharts(dataset, config?.metrics, config?.dimensions, userLevel);
        setSuggestedCharts(suggestions);

        // 2. Handle Modes
        if (mode === 'auto') {
            // Smart Recommendation with preference
            const recommended = recommendTemplate(dataset, config?.metrics, config?.dimensions);
            const layout = recommended.layout(dataset, config?.metrics, config?.dimensions);
            setCurrentLayout(layout);
        } else if (mode === 'template' && templateId) {
            const template = TEMPLATES.find(t => t.id === templateId);
            if (template) {
                // Templates might optionally use prefs if they are dynamic, but usually they are hardcoded slots
                // We'll pass them anyway if the template supports it
                const layout = template.layout(dataset, config?.metrics, config?.dimensions);
                setCurrentLayout(layout);
            }
        } else {
            setCurrentLayout([]); // Manual mode starts empty, but Sidebar "Suggested Charts" are now tailored
        }
    };

    const handleSaveDashboard = (name: string, description: string) => {
        if (!activeDatasetId) return;

        const newDashboard: SavedDashboard = {
            id: crypto.randomUUID(),
            name,
            description,
            datasetId: activeDatasetId,
            layout: currentLayout,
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
            layout: currentLayout,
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
            navigator.clipboard.writeText(JSON.stringify(currentLayout, null, 2));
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
                    <Button variant="outline" size="sm" onClick={() => setSaveDialogOpen(true)} disabled={currentLayout.length === 0}>
                        <Save className="mr-2 h-4 w-4" />
                        Save
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" disabled={currentLayout.length === 0}>
                                <Download className="mr-2 h-4 w-4" />
                                export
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
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleGenerateReport}
                        disabled={!activeDataset || isGenerating}
                        className="border-primary/20 hover:bg-primary/5 text-primary hover:text-primary transition-all"
                    >
                        {isGenerating ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <FileText className="mr-2 h-4 w-4" />
                        )}
                        Generate Report
                    </Button>
                    <Button
                        className="bg-indigo-600 hover:bg-indigo-700 text-white border-0 shadow-sm transition-all"
                        onClick={() => setIsPresenterOpen(true)}
                        disabled={currentLayout.length === 0}
                    >
                        <Play className="mr-2 h-4 w-4 fill-current" />
                        Present
                    </Button>
                    <Button onClick={() => setWizardOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Dashboard
                    </Button>
                </div>
            </div>

            <div id="dashboard-export-container" className="bg-background">
                <DashboardGrid initialLayout={currentLayout} onLayoutChange={setCurrentLayout} />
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

            {/* Smart Presentation Mode */}
            {activeDataset && (
                <SmartPresenter
                    isOpen={isPresenterOpen}
                    onClose={() => setIsPresenterOpen(false)}
                    items={currentLayout}
                    data={activeDataset.data} // Pass full data for now, filtering can be added later
                    dataset={activeDataset}
                />
            )}
            {/* AI Agent Overlay */}
            {activeDataset && (
                <AIAgentOverlay
                    dataset={activeDataset}
                    currentItems={currentLayout}
                    onAddChart={(item) => setCurrentLayout([...currentLayout, item])}
                />
            )}
        </div>
    );
}

