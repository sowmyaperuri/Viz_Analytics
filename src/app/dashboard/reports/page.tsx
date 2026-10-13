"use client";

import { useReportStore, Report } from "@/lib/report-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText, Trash2, Download, Eye, Calendar, LayoutDashboard, Pencil, Check, X, FileJson, FileDown } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { exportAsJson, exportAsPDF } from "@/lib/export-utils";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

export default function ReportsPage() {
    const { reports, removeReport, updateReport } = useReportStore();
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");

    const startEditing = (report: Report) => {
        setEditingId(report.id);
        setEditTitle(report.title);
    };

    const saveEditing = (id: string) => {
        if (editTitle.trim()) {
            updateReport(id, { title: editTitle });
        }
        setEditingId(null);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytical Reports</h1>
                <p className="text-muted-foreground mt-1">
                    Review and manage your generated deep-dive reports.
                </p>
            </div>

            {reports.length === 0 ? (
                <Card className="border-dashed border-2">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="p-4 rounded-full bg-secondary mb-4">
                            <FileText className="w-10 h-10 text-muted-foreground" />
                        </div>
                        <h3 className="font-semibold text-lg">No reports generated yet</h3>
                        <p className="text-sm text-muted-foreground max-w-sm mb-6">
                            Go to your dashboard and click "Generate Report" to create a structured analysis of your data.
                        </p>
                        <Button onClick={() => window.location.href = '/dashboard'}>
                            Go to Dashboard
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {reports.map((report) => (
                        <Card key={report.id} className="group hover:ring-1 hover:ring-primary/50 transition-all">
                            <CardHeader className="pb-2">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                        <div className="p-2 rounded bg-indigo-500/10 text-indigo-500 shrink-0">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            {editingId === report.id ? (
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        value={editTitle}
                                                        onChange={(e) => setEditTitle(e.target.value)}
                                                        className="h-7 text-sm px-2"
                                                        autoFocus
                                                        onClick={(e) => e.stopPropagation()}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') saveEditing(report.id);
                                                            if (e.key === 'Escape') setEditingId(null);
                                                        }}
                                                    />
                                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-green-500 hover:text-green-600" onClick={() => saveEditing(report.id)}>
                                                        <Check className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 group/title">
                                                    <CardTitle className="text-base truncate" title={report.title}>
                                                        {report.title}
                                                    </CardTitle>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            startEditing(report);
                                                        }}
                                                    >
                                                        <Pencil className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            )}
                                            <CardDescription className="text-xs flex items-center gap-1 mt-0.5">
                                                <Calendar className="w-3 h-3" />
                                                {format(new Date(report.generatedAt), "MMM d, yyyy • HH:mm")}
                                            </CardDescription>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-xs text-muted-foreground line-clamp-2 mb-4 h-8">
                                    {report.summary}
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-primary/60 font-semibold uppercase tracking-wider mb-4">
                                    <LayoutDashboard className="w-3 h-3" />
                                    {report.dashboardName}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="secondary"
                                        className="flex-1 h-8 text-xs"
                                        onClick={() => setSelectedReport(report)}
                                    >
                                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                                        View Report
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                                        title="Download JSON"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            exportAsJson(report, `report-${report.id}`);
                                        }}
                                    >
                                        <FileJson className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                        onClick={() => removeReport(report.id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Report Detail Modal */}
            <Dialog open={!!selectedReport} onOpenChange={(open) => !open && setSelectedReport(null)}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-xl border-white/10 shadow-2xl">
                    {selectedReport && (
                        <div id={`report-content-${selectedReport.id}`} className="space-y-8 py-4 px-6 bg-background rounded-lg">
                            <div className="space-y-2 border-b border-white/5 pb-6">
                                <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-[0.2em]">
                                    Analytical Report
                                </div>
                                <h2 className="text-3xl font-bold">{selectedReport.title}</h2>
                                <div className="text-sm text-muted-foreground">
                                    Generated from {selectedReport.dashboardName} on {format(new Date(selectedReport.generatedAt), "MMMM d, yyyy")}
                                </div>
                            </div>

                            <div className="space-y-8">
                                {/* 1. Executive Summary */}
                                <section>
                                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-3 text-primary">
                                        1. Executive Summary
                                    </h3>
                                    <div className="p-4 rounded-lg border border-white/5 bg-secondary/10 text-muted-foreground leading-relaxed italic">
                                        "{selectedReport.summary}"
                                    </div>
                                </section>

                                {/* 2. Key Metrics (KPIs) */}
                                <section>
                                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-3 text-primary">
                                        2. Key Metrics (KPIs)
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {selectedReport.kpis?.map((kpi, idx) => (
                                            <div key={idx} className="p-4 rounded-lg border border-white/5 bg-secondary/20 text-center">
                                                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{kpi.label}</div>
                                                <div className="text-xl font-bold text-foreground">{kpi.value}</div>
                                                {kpi.trend && <div className="text-xs text-green-400 mt-1">{kpi.trend}</div>}
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* 3. Visual Insights */}
                                <section>
                                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-3 text-primary">
                                        3. Visual Insights
                                    </h3>
                                    <div className="grid grid-cols-1 gap-6">
                                        {selectedReport.sections.map((section, idx) => (
                                            <div key={section.id} className="p-6 rounded-xl bg-secondary/30 border border-white/5 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="font-bold text-foreground flex items-center gap-2">
                                                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/20 text-primary text-[10px]">
                                                            {idx + 1}
                                                        </span>
                                                        {section.title}
                                                    </h4>
                                                    <span className="text-[10px] uppercase tracking-widest bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                                                        {section.config.type}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-foreground/80 leading-relaxed bg-background/50 p-4 rounded-lg border border-white/5">
                                                    {section.insight}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* 4. Observations */}
                                <section>
                                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-3 text-primary">
                                        4. Observations
                                    </h3>
                                    <ul className="list-disc list-inside space-y-2 text-muted-foreground p-4 rounded-lg border border-white/5 bg-secondary/10">
                                        {selectedReport.observations?.map((obs, idx) => (
                                            <li key={idx} className="text-sm">{obs}</li>
                                        ))}
                                    </ul>
                                </section>

                                {/* 5. Conclusions */}
                                <section>
                                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-3 text-primary">
                                        5. Conclusions & Recommendations
                                    </h3>
                                    <div className="p-4 rounded-lg border border-primary/20 bg-primary/5 text-foreground leading-relaxed">
                                        {selectedReport.conclusions}
                                    </div>
                                </section>
                            </div>

                            <div className="pt-6 flex justify-end gap-3 border-t border-white/5 no-export">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => exportAsJson(selectedReport, `report-${selectedReport.id}`)}
                                >
                                    <FileJson className="w-4 h-4 mr-2" />
                                    Export JSON
                                </Button>
                                <Button
                                    size="sm"
                                    className="bg-indigo-600 hover:bg-indigo-700"
                                    onClick={() => exportAsPDF(`report-content-${selectedReport.id}`, `report-${selectedReport.id}`)}
                                >
                                    <FileDown className="w-4 h-4 mr-2" />
                                    Download PDF
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
