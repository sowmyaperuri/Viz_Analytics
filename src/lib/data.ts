export interface MetricData {
    label: string;
    value: number;
    change: number;
    trend: 'up' | 'down' | 'neutral';
}

export interface ChartDataPoint {
    name: string;
    value: number;
    [key: string]: any;
}

export interface Campaign {
    id: string;
    name: string;
    status: 'active' | 'paused' | 'ended';
    budget: number;
    spent: number;
    impressions: number;
    clicks: number;
    conversions: number;
}

// Mock Data Generators

export const kpiData: MetricData[] = [
    { label: "Total Revenue", value: 1250000, change: 12.5, trend: 'up' },
    { label: "Active Users", value: 45231, change: -2.3, trend: 'down' },
    { label: "Conversion Rate", value: 3.2, change: 0.8, trend: 'up' },
    { label: "Avg. Session", value: 4.8, change: 1.1, trend: 'up' },
];

export const revenueData: ChartDataPoint[] = [
    { name: 'Jan', value: 4000 },
    { name: 'Feb', value: 3000 },
    { name: 'Mar', value: 2000 },
    { name: 'Apr', value: 2780 },
    { name: 'May', value: 1890 },
    { name: 'Jun', value: 2390 },
    { name: 'Jul', value: 3490 },
    { name: 'Aug', value: 4200 },
    { name: 'Sep', value: 3100 },
    { name: 'Oct', value: 3800 },
    { name: 'Nov', value: 4600 },
    { name: 'Dec', value: 5400 },
];

export const trafficSourceData: ChartDataPoint[] = [
    { name: 'Direct', value: 400 },
    { name: 'Social', value: 300 },
    { name: 'Organic', value: 300 },
    { name: 'Referral', value: 200 },
];

export const recentCampaigns: Campaign[] = [
    { id: '1', name: 'Summer Sale 2025', status: 'active', budget: 50000, spent: 12000, impressions: 450000, clicks: 12000, conversions: 450 },
    { id: '2', name: 'Product Launch Q1', status: 'ended', budget: 100000, spent: 98000, impressions: 1200000, clicks: 45000, conversions: 2100 },
    { id: '3', name: 'Retargeting Alpha', status: 'paused', budget: 20000, spent: 5400, impressions: 80000, clicks: 1200, conversions: 80 },
    { id: '4', name: 'Influencer Collab', status: 'active', budget: 75000, spent: 32000, impressions: 600000, clicks: 28000, conversions: 950 },
    { id: '5', name: 'Email Drip Series', status: 'active', budget: 5000, spent: 1200, impressions: 50000, clicks: 8000, conversions: 320 },
];
