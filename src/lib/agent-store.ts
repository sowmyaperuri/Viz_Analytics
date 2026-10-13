import { create } from 'zustand';

interface AgentStore {
    highlightedWidgetIds: string[];
    chartExplanations: Record<string, { summary: string; insight: string; prediction?: string; isLocal?: boolean }>; // i (widgetId) -> structured explanation
    setHighlightedWidgetIds: (ids: string[]) => void;
    setChartExplanation: (id: string, explanation: { summary: string; insight: string; prediction?: string; isLocal?: boolean }) => void;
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
