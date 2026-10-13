import { create } from 'zustand';

interface UIState {
    isSidebarCollapsed: boolean;
    isSuggestedChartsOpen: boolean;
    toggleSidebar: () => void;
    setSidebarCollapsed: (collapsed: boolean) => void;
    setSuggestedChartsOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
    isSidebarCollapsed: false,
    isSuggestedChartsOpen: false,
    toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
    setSidebarCollapsed: (collapsed: boolean) => set({ isSidebarCollapsed: collapsed }),
    setSuggestedChartsOpen: (open: boolean) => set({ isSuggestedChartsOpen: open }),
}));
