import { create } from 'zustand';
import { persist, StateStorage, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';

export interface ReportSection {
    id: string;
    type: 'chart' | 'text' | 'kpi';
    title: string;
    content: string;
    insight: string;
    config?: any;
    data?: any[];
}

export interface Report {
    id: string;
    title: string;
    subtitle?: string; // Project / Date context
    dashboardId: string;
    dashboardName: string;
    generatedAt: string;
    summary: string; // Executive Summary
    kpis: { label: string; value: string; trend?: string }[]; // Key Metrics
    sections: ReportSection[]; // Visual Insights
    observations: string[]; // Bullet points
    conclusions: string; // Recommendations
}

interface ReportState {
    reports: Report[];
    addReport: (report: Report) => void;
    updateReport: (id: string, updates: Partial<Report>) => void;
    removeReport: (id: string) => void;
    getReport: (id: string) => Report | undefined;
}

// Custom storage object for IndexedDB
const idbStorage: StateStorage = {
    getItem: async (name: string): Promise<string | null> => {
        return (await get(name)) || null;
    },
    setItem: async (name: string, value: string): Promise<void> => {
        await set(name, value);
    },
    removeItem: async (name: string): Promise<void> => {
        await del(name);
    },
};

export const useReportStore = create<ReportState>()(
    persist(
        (set, get) => ({
            reports: [],
            addReport: (report) => set((state) => ({
                reports: [report, ...state.reports]
            })),
            updateReport: (id, updates) => set((state) => ({
                reports: state.reports.map((r) => r.id === id ? { ...r, ...updates } : r)
            })),
            removeReport: (id) => set((state) => ({
                reports: state.reports.filter((r) => r.id !== id)
            })),
            getReport: (id) => get().reports.find(r => r.id === id),
        }),
        {
            name: 'report-storage',
            storage: createJSONStorage(() => idbStorage),
        }
    )
);
