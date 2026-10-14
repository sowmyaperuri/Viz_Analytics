import { create } from 'zustand';

export interface ChartExplanation {
    summary: string;
    insight: string;
    prediction?: string;
    cagr?: string;
    volatility?: string;
    anomalies?: string;
    isLocal?: boolean;
}

interface AgentStore {
    highlightedWidgetIds: string[];
    chartExplanations: Record<string, ChartExplanation>;
    setHighlightedWidgetIds: (ids: string[]) => void;
    setChartExplanation: (id: string, explanation: ChartExplanation) => void;
    clearHighlights: () => void;
}

export const useAgentStore = create<AgentStore>((set) => ({
    highlightedWidgetIds: [],
    chartExplanations: {},
    setHighlightedWidgetIds: (ids) => set({ highlightedWidgetIds: ids }),
    setChartExplanation: (id, explanation) => set((state) => ({
        chartExplanations: { ...state.chartExplanations, [id]: explanation }
    })),
    clearHighlights: () => set({ highlightedWidgetIds: [] }),
}));
