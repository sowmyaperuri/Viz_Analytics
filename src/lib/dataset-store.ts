import { create } from 'zustand';
import { persist, StateStorage, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import { SuggestedChart } from './chart-discovery';

export interface Dataset {
    id: string;
    name: string;
    data: any[];
    columns: string[];
    uploadDate: string;
}

interface DatasetState {
    datasets: Dataset[];
    activeDatasetId: string | null;
    suggestedCharts: SuggestedChart[];
    addDataset: (dataset: Dataset) => void;
    setActiveDataset: (id: string) => void;
    removeDataset: (id: string) => void;
    setSuggestedCharts: (charts: SuggestedChart[]) => void;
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

const SAMPLE_FINANCIAL_DATA = [
    { Date: '2023-01-01', Revenue: 50000, Expenses: 35000, Profit: 15000, 'Profit Margin': 30, Segment: 'Enterprise', Region: 'North' },
    { Date: '2023-02-01', Revenue: 55000, Expenses: 38000, Profit: 17000, 'Profit Margin': 31, Segment: 'Enterprise', Region: 'North' },
    { Date: '2023-03-01', Revenue: 48000, Expenses: 34000, Profit: 14000, 'Profit Margin': 29, Segment: 'SMB', Region: 'South' },
    { Date: '2023-04-01', Revenue: 60000, Expenses: 40000, Profit: 20000, 'Profit Margin': 33, Segment: 'SMB', Region: 'East' },
    { Date: '2023-05-01', Revenue: 70000, Expenses: 45000, Profit: 25000, 'Profit Margin': 35, Segment: 'Enterprise', Region: 'West' },
];

export const useDatasetStore = create<DatasetState>()(
    persist(
        (set) => ({
            datasets: [
                {
                    id: 'finance-sample-1',
                    name: 'Financial Statements 2023',
                    data: SAMPLE_FINANCIAL_DATA,
                    columns: Object.keys(SAMPLE_FINANCIAL_DATA[0]),
                    uploadDate: new Date().toISOString()
                }
            ],
            activeDatasetId: null,
            suggestedCharts: [],
            addDataset: (dataset) => set((state) => ({
                datasets: [...state.datasets, dataset],
                activeDatasetId: dataset.id // Auto-select new dataset
            })),
            setActiveDataset: (id) => set({ activeDatasetId: id }),
            removeDataset: (id) => set((state) => ({
                datasets: state.datasets.filter((d) => d.id !== id),
                activeDatasetId: state.activeDatasetId === id ? null : state.activeDatasetId
            })),
            setSuggestedCharts: (charts) => set({ suggestedCharts: charts }),
        }),
        {
            name: 'dataset-storage',
            storage: createJSONStorage(() => idbStorage),
        }
    )
);
