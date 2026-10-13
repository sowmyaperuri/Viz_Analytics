"use client";

import { useState, useCallback } from "react";
import { useDatasetStore, Dataset } from "@/lib/dataset-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, FileSpreadsheet, Trash2, Table, Eye } from "lucide-react";
import Papa from "papaparse";
import { cn } from "@/lib/utils";
import { DatasetPreview } from "@/components/dashboard/dataset-preview";

export default function DatasetsPage() {
    const { datasets, addDataset, removeDataset, activeDatasetId, setActiveDataset } = useDatasetStore();
    const [isDragging, setIsDragging] = useState(false);
    const [parsing, setParsing] = useState(false);
    const [previewDataset, setPreviewDataset] = useState<Dataset | null>(null);

    const handleFileUpload = (file: File) => {
        setParsing(true);
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                const newDataset: Dataset = {
                    id: crypto.randomUUID(),
                    name: file.name,
                    data: results.data,
                    columns: results.meta.fields || [],
                    uploadDate: new Date().toLocaleDateString(),
                };
                addDataset(newDataset);
                setParsing(false);
            },
            error: (error) => {
                console.error("CSV Parse Error:", error);
                setParsing(false);
            }
        });
    };

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0 && files[0].type === "text/csv") {
            handleFileUpload(files[0]);
        } else {
            alert("Please upload a valid CSV file.");
        }
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Data Management</h1>
                <p className="text-muted-foreground mt-1">
                    Upload and manage your datasets. Creating dashboards starts here.
                </p>
            </div>

            {/* Upload Area */}
            <Card
                className={cn(
                    "border-2 border-dashed transition-all duration-200 cursor-pointer",
                    isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
                )}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
            >
                <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                    <div className="p-4 rounded-full bg-secondary">
                        <UploadCloud className="w-10 h-10 text-primary" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="font-semibold text-lg">
                            {parsing ? "Parsing CSV..." : "Click to upload or drag and drop"}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            CSV files only (Max 10MB)
                        </p>
                    </div>
                    <Input
                        type="file"
                        accept=".csv"
                        className="hidden"
                        id="file-upload"
                        onChange={(e) => {
                            if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                        }}
                    />
                    <Button disabled={parsing} onClick={() => document.getElementById('file-upload')?.click()}>
                        Select File
                    </Button>
                </CardContent>
            </Card>

            {/* Dataset List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {datasets.map((dataset) => (
                    <Card key={dataset.id} className={cn("relative group transition-all", activeDatasetId === dataset.id ? "ring-2 ring-primary" : "")}>
                        <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded bg-green-500/10 text-green-500">
                                        <FileSpreadsheet className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base truncate max-w-[150px]" title={dataset.name}>
                                            {dataset.name}
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            {dataset.data.length} rows • {dataset.columns.length} columns
                                        </CardDescription>
                                    </div>
                                </div>
                                {activeDatasetId === dataset.id && (
                                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">Active</span>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xs text-muted-foreground mb-4">
                                Uploaded on {dataset.uploadDate}
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant={activeDatasetId === dataset.id ? "secondary" : "default"}
                                    className="w-full h-8 text-xs"
                                    onClick={() => setActiveDataset(dataset.id)}
                                >
                                    {activeDatasetId === dataset.id ? "Selected" : "use Dataset"}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                                    onClick={() => setPreviewDataset(dataset)}
                                    title="Preview Data"
                                >
                                    <Eye className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => removeDataset(dataset.id)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <DatasetPreview
                dataset={previewDataset}
                isOpen={!!previewDataset}
                onClose={() => setPreviewDataset(null)}
            />
        </div>
    );
}
