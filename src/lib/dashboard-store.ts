import { create } from 'zustand';
import { persist, StateStorage, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import { WidgetItem } from '@/components/dashboard/grid';

export interface SavedDashboard {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
    datasetId: string;
    layout: WidgetItem[];
    thumbnail?: string; // Base64 placeholder for future
}

interface DashboardState {
    savedDashboards: SavedDashboard[];
    saveDashboard: (dashboard: SavedDashboard) => void;
    deleteDashboard: (id: string) => void;
    updateDashboard: (id: string, updates: Partial<SavedDashboard>) => void;
    getDashboard: (id: string) => SavedDashboard | undefined;

    // Active Session State (Not Always Persisted immediately)
    currentLayout: WidgetItem[];
    setCurrentLayout: (layout: WidgetItem[]) => void;
    addItemToLayout: (item: WidgetItem) => void;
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

export const useDashboardStore = create<DashboardState>()(
    persist(
        (set, get) => ({
            savedDashboards: [],
            currentLayout: [], // Initialize empty
            saveDashboard: (dashboard) => set((state) => {
                const exists = state.savedDashboards.find(d => d.id === dashboard.id);
                if (exists) {
                    return {
                        savedDashboards: state.savedDashboards.map(d => d.id === dashboard.id ? dashboard : d)
                    };
                }
                return { savedDashboards: [...state.savedDashboards, dashboard] };
            }),
            deleteDashboard: (id) => set((state) => ({
                savedDashboards: state.savedDashboards.filter((d) => d.id !== id)
            })),
            updateDashboard: (id, updates) => set((state) => ({
                savedDashboards: state.savedDashboards.map((d) =>
                    d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
                ),
            })),
            getDashboard: (id) => get().savedDashboards.find((d) => d.id === id),

            setCurrentLayout: (layout) => set({ currentLayout: layout }),
            addItemToLayout: (item) => set((state) => ({
                currentLayout: [...state.currentLayout, item]
            })),
        }),
        {
            name: 'dashboard-storage',
            storage: createJSONStorage(() => idbStorage),
            partialize: (state) => ({ savedDashboards: state.savedDashboards }), // Only persist saved dashboards, not transient layout unless intended
        }
    )
);
