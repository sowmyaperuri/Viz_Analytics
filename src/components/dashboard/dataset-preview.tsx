"use client";

import { Dataset } from "@/lib/dataset-store";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Table as TableIcon, FileSpreadsheet } from "lucide-react";

interface DatasetPreviewProps {
    dataset: Dataset | null;
    isOpen: boolean;
    onClose: () => void;
}

export function DatasetPreview({ dataset, isOpen, onClose }: DatasetPreviewProps) {
    if (!dataset) return null;

    // Show first 20 rows as a preview
    const previewData = dataset.data.slice(0, 20);

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-5xl max-h-[85vh] flex flex-col p-0 overflow-hidden bg-background/95 backdrop-blur-xl border-white/10 shadow-2xl z-[100]">
                <DialogHeader className="p-6 border-b shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                            <FileSpreadsheet className="w-6 h-6" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold flex items-center gap-2">
                                {dataset.name}
                                <span className="text-[10px] uppercase tracking-widest bg-secondary px-2 py-0.5 rounded-full text-muted-foreground font-bold">
                                    Preview
                                </span>
                            </DialogTitle>
                            <DialogDescription className="text-sm">
                                showing first {previewData.length} rows of {dataset.data.length} total
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-auto p-0 relative">
                    <div className="min-w-full inline-block align-middle">
                        <div className="overflow-hidden">
                            <table className="min-w-full divide-y divide-white/5 border-collapse">
                                <thead className="bg-secondary/50 sticky top-0 z-10 backdrop-blur-md">
                                    <tr>
                                        {dataset.columns.map((col) => (
                                            <th
                                                key={col}
                                                className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider border-b border-white/5 whitespace-nowrap"
                                            >
                                                {col}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 bg-transparent">
                                    {previewData.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-primary/5 transition-colors">
                                            {dataset.columns.map((col) => (
                                                <td
                                                    key={col}
                                                    className="px-4 py-2.5 text-xs text-foreground/80 whitespace-nowrap border-b border-white/5"
                                                >
                                                    {String(row[col] ?? "-")}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {dataset.data.length > 20 && (
                        <div className="p-4 text-center border-t border-white/5 bg-secondary/20 shrink-0">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
                                Data truncated for preview
                            </p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
