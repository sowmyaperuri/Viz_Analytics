"use client";

import { useDatasetStore } from "@/lib/dataset-store";

export function DataInspector() {
    const { datasets, activeDatasetId } = useDatasetStore();
    const activeDataset = datasets.find(d => d.id === activeDatasetId);

    if (!activeDataset) return <div className="p-4 border border-red-500">No Active Dataset</div>;

    const { columns, data } = activeDataset;
    const sample = data.slice(0, 3);

    return (
        <div className="p-6 m-4 border-2 border-yellow-400 bg-yellow-950/30 rounded-lg text-xs font-mono overflow-auto max-h-[400px]">
            <h3 className="text-xl font-bold text-yellow-400 mb-4">🕵️ Data Inspector (Debug Mode)</h3>

            <div className="mb-4">
                <strong className="text-white">Detected Columns ({columns.length}):</strong>
                <div className="flex flex-wrap gap-2 mt-2">
                    {columns.map(c => (
                        <span key={c} className="px-2 py-1 bg-black/50 rounded text-cyan-300 border border-cyan-800">
                            {c}
                        </span>
                    ))}
                </div>
            </div>

            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b border-white/20">
                        {columns.map(c => <th key={c} className="p-2 text-white">{c}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {sample.map((row, i) => (
                        <tr key={i} className="border-b border-white/10 hover:bg-white/5">
                            {columns.map(c => {
                                const val = row[c]; // Raw value
                                return (
                                    <td key={c} className="p-2 text-gray-300">
                                        <div className="flex flex-col">
                                            <span>{String(val)}</span>
                                            <span className="text-[10px] text-gray-500">Type: {typeof val}</span>
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
