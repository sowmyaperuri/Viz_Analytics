import { WidgetItem } from "@/components/dashboard/grid";
import { Dataset } from "@/lib/dataset-store";
import { isNumeric } from "./chart-utils";
import _ from "lodash";

export interface DashboardTemplate {
    id: string;
    name: string;
    description: string;
    icon: string; // Lucide icon name or similar identifier
    layout: (dataset: Dataset, preferredMetrics?: string[], preferredDimensions?: string[]) => WidgetItem[];
}

// Helper to find columns
const getCols = (ds: Dataset) => {
    const num = ds.columns.filter(c => {
        const val = ds.data[0][c];
        const name = c.toLowerCase();
        // Exclude Year/Date from being treated as a 'Metric' for charts
        if (name.includes('year') || name.includes('date') || name.includes('id')) return false;
        return isNumeric(val);
    });
    const cat = ds.columns.filter(c => {
        const val = ds.data[0][c];
        return !isNumeric(val) && typeof val === 'string';
    });
    const date = ds.columns.find(c => c.toLowerCase().includes('date') || c.toLowerCase().includes('time') || c.toLowerCase().includes('year') || c.toLowerCase().includes('month'));

    return { num, cat, date };
};

export const TEMPLATES: DashboardTemplate[] = [
    {
        id: "executive-overview",
        name: "Executive Command",
        description: "Balanced layout with high-level KPI cards followed by analytical charts.",
        icon: "LayoutDashboard",
        layout: (ds, preferredMetrics, preferredDimensions) => {
            const { num, cat, date } = getCols(ds);
            const items: WidgetItem[] = [];

            // Use preference if available, else fallback to auto-detect
            const metrics = (preferredMetrics && preferredMetrics.length > 0) ? preferredMetrics : num.slice(0, 4);
            const primaryCat = (preferredDimensions && preferredDimensions.length > 0) ? preferredDimensions[0] : (date || cat[0] || "Unknown");
            metrics.forEach((m, idx) => {
                items.push({
                    i: `kpi-${idx}`,
                    x: idx * 3, y: 0, w: 3, h: 4, // Taller metrics for cleaner look
                    type: "Metric",
                    title: `Total ${m}`,
                    yAxis: m
                });
            });

            // 5. Main Trend Chart (Wide - Row 2)
            items.push({
                i: "main-trend",
                x: 0, y: 4, w: 9, h: 9, // Wide column
                type: "Area Chart", // Changed from Line to Area for variety
                title: `${metrics[0] || 'Revenue'} Trend`,
                title: `${metrics[0] || 'Revenue'} Trend`,
                xAxis: primaryCat,
                yAxis: metrics[0] || "Unknown"
            });

            // 6. Distribution Pie (Side - Row 2)
            items.push({
                i: "dist-pie",
                x: 9, y: 4, w: 3, h: 9, // Side panel
                type: "Pie Chart",
                title: `${metrics[0] || 'Revenue'} by ${cat[0] || 'Segment'}`,
                xAxis: cat[0] || "Unknown",
                yAxis: metrics[0] || "Unknown"
            });

            // 7. Additional Comparison (Row 3)
            if (metrics.length > 1) {
                items.push({
                    i: "comp-bar",
                    x: 0, y: 13, w: 12, h: 9,
                    type: "Bar Chart",
                    title: `${metrics[1]} vs ${metrics[0]}`,
                    xAxis: cat[0] || "Unknown",
                    yAxis: metrics[1]
                });
            }

            return items;
        }
    },
    {
        id: "marketing-roi",
        name: "Marketing ROI Master",
        description: "Focus on conversion and performance metrics across channels.",
        icon: "Target",
        layout: (ds) => {
            const { num, cat } = getCols(ds);
            const items: WidgetItem[] = [];

            // Row 1: KPI Summary
            items.push({ i: "spend-kpi", x: 0, y: 0, w: 4, h: 4, type: "Metric", title: "Media Spend", yAxis: num[0] });
            items.push({ i: "return-kpi", x: 4, y: 0, w: 4, h: 4, type: "Metric", title: "Revenue Return", yAxis: num[1] || num[0] });
            items.push({ i: "roi-kpi", x: 8, y: 0, w: 4, h: 4, type: "Metric", title: "Campaign ROI", yAxis: num[2] || num[0] });

            // Row 2: Performance breakdown
            items.push({ i: "channel-bar", x: 0, y: 4, w: 7, h: 9, type: "Bar Chart", title: "Channel Performance", xAxis: cat[0], yAxis: num[1] || num[0] });
            items.push({ i: "share-pie", x: 7, y: 4, w: 5, h: 9, type: "Pie Chart", title: "Market Share", xAxis: cat[0], yAxis: num[0] });

            return items;
        }
    },
    {
        id: "sales-leaderboard",
        name: "Sales Leaderboard",
        description: "Professional leaderboard view with regional breakdowns.",
        icon: "Trophy",
        layout: (ds) => {
            const { num, cat } = getCols(ds);
            return [
                { i: "gold", x: 0, y: 0, w: 4, h: 5, type: "Metric", title: "Top Performance", yAxis: num[0] },
                { i: "silver", x: 4, y: 0, w: 4, h: 5, type: "Metric", title: "Avg Achievement", yAxis: num[0] },
                { i: "bronze", x: 8, y: 0, w: 4, h: 5, type: "Metric", title: "Pipeline Value", yAxis: num[0] },
                { i: "main-bar", x: 0, y: 5, w: 12, h: 10, type: "Bar Chart", title: "Regional Revenue Breakdown", xAxis: cat[0], yAxis: num[0] },
            ];
        }
    },
    {
        id: "product-pulse",
        name: "Inventory & Growth",
        description: "Track inventory movement and category health.",
        icon: "Package",
        layout: (ds) => {
            const { num, cat } = getCols(ds);
            return [
                { i: "p1", x: 0, y: 0, w: 6, h: 9, type: "Bar Chart", title: "Stock by Category", xAxis: cat[0], yAxis: num[0] },
                { i: "p2", x: 6, y: 0, w: 6, h: 9, type: "Pie Chart", title: "Quantity Split", xAxis: cat[0], yAxis: num[0] },
                { i: "p3", x: 0, y: 9, w: 12, h: 10, type: "Line Chart", title: "Inventory Movement Trend", xAxis: cat[1] || cat[0], yAxis: num[1] || num[0] },
            ];
        }
    },
    {
        id: "financial-wall",
        name: "Financial Overview",
        description: "Dense analytic view using diverse chart types for comprehensive analysis.",
        icon: "TrendingUp",
        layout: (ds) => {
            const { num, date, cat } = getCols(ds);
            const items: WidgetItem[] = [];
            const metrics = num.slice(0, 4);

            // Cycle through different chart types for visual variety
            // Cycle through different chart types for visual variety
            const types = ["Area Chart", "Bar Chart", "Line Chart", "Composed Chart"];

            // Smart Layout:
            // 1. Identify Revenue and Expenses for a special comparison chart
            const revCol = num.find(c => c.toLowerCase().includes('revenue') || c.toLowerCase().includes('sales'));
            const expCol = num.find(c => c.toLowerCase().includes('expense') || c.toLowerCase().includes('cost'));
            const netIncCol = num.find(c => c.toLowerCase().includes('net income') || c.toLowerCase().includes('profit'));

            // Filter out Net Income from the generic loop if we are going to replace it
            const genericMetrics = metrics.filter(m => m !== netIncCol && m !== revCol && m !== expCol);

            // Add top generic metrics back to fill slots (max 2)
            if (revCol) genericMetrics.unshift(revCol);
            // We intentionally don't add Exp/NetInc back to 'generic' slots if we use the combo chart

            // Manually craft the layout for better meaning

            // Slot 1: Top Metric Trend (Revenue)
            if (revCol) {
                items.push({
                    i: 'fin-main-trend',
                    x: 0, y: 0, w: 6, h: 8,
                    type: 'Area Chart',
                    title: `${revCol} Trend`,
                    xAxis: date || "Date",
                    yAxis: revCol
                });
            } else if (genericMetrics[0]) {
                items.push({
                    i: 'fin-0',
                    x: 0, y: 0, w: 6, h: 8,
                    type: 'Area Chart',
                    title: `${genericMetrics[0]} Trend`,
                    xAxis: date || "Date",
                    yAxis: genericMetrics[0]
                });
            }

            // Slot 2: Cost/Expense or Second Metric
            const secondMetric = genericMetrics[1] || expCol;
            if (secondMetric) {
                items.push({
                    i: 'fin-1',
                    x: 6, y: 0, w: 6, h: 8,
                    type: 'Bar Chart',
                    title: `${secondMetric} Analysis`,
                    xAxis: date || "Date",
                    yAxis: secondMetric
                });
            }

            // Slot 3: The "Meaningful" Replacement for Net Income
            // Revenue vs Expenses (Profitability View)
            if (revCol && expCol) {
                items.push({
                    i: 'fin-profitability',
                    x: 0, y: 8, w: 12, h: 8, // Wide view
                    type: 'Composed Chart',
                    title: 'Profitability: Revenue vs Expenses',
                    xAxis: date || "Date",
                    yAxis: revCol, // Bar
                    zAxis: expCol  // Line
                });
            } else if (netIncCol) {
                // If we only have Net Income but no components, keep it but maybe different viz
                items.push({
                    i: 'fin-net',
                    x: 0, y: 8, w: 12, h: 8,
                    type: 'Bar Chart',
                    title: `${netIncCol} Performance`,
                    xAxis: date || "Date",
                    yAxis: netIncCol
                });
            } else if (genericMetrics[2]) {
                items.push({
                    i: 'fin-2',
                    x: 0, y: 8, w: 12, h: 8,
                    type: 'Line Chart',
                    title: `${genericMetrics[2]} Analysis`,
                    xAxis: date || "Date",
                    yAxis: genericMetrics[2]
                });
            }

            // If we have categories, add a Pie/Donut chart at the bottom if space permits or as a swap
            if (cat.length > 0 && items.length < 5) {
                items.push({
                    i: `fin-pie`,
                    x: 0,
                    y: 16, // Row 3
                    w: 12, h: 8,
                    type: "Pie Chart",
                    title: `${metrics[0]} by ${cat[0]}`,
                    xAxis: cat[0],
                    yAxis: metrics[0]
                });
            }

            return items;
        }
    }
];

// Helper to recommend a template based on column names (and preferences)
export function recommendTemplate(ds: Dataset, preferredMetrics?: string[], preferredDimensions?: string[]): DashboardTemplate {
    // If specific metrics are chosen, bias towards templates that fit those
    const cols = (preferredMetrics && preferredMetrics.length > 0) ? preferredMetrics.join(' ').toLowerCase() : ds.columns.join(' ').toLowerCase();

    if (cols.includes('tax') || cols.includes('profit') || cols.includes('margin') || cols.includes('cost') || cols.includes('budget')) {
        return TEMPLATES.find(t => t.id === 'financial-wall') || TEMPLATES[0];
    }

    if (cols.includes('sku') || cols.includes('inventory') || cols.includes('stock') || cols.includes('product') || cols.includes('category')) {
        return TEMPLATES.find(t => t.id === 'product-pulse') || TEMPLATES[0];
    }

    if (cols.includes('region') || cols.includes('country') || cols.includes('rep') || cols.includes('salesperson') || cols.includes('quota')) {
        return TEMPLATES.find(t => t.id === 'sales-leaderboard') || TEMPLATES[0];
    }

    if (cols.includes('ad') || cols.includes('campaign') || cols.includes('click') || cols.includes('impression') || cols.includes('conversion')) {
        return TEMPLATES.find(t => t.id === 'marketing-roi') || TEMPLATES[0];
    }

    // Default to Executive Overview
    return TEMPLATES[0];
}
