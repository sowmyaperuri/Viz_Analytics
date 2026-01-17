import { Dataset } from "./dataset-store";
import { isNumeric, parseNumericValue } from "./chart-utils";

export interface SuggestedChart {
    id: string;
    type: string; // 'Bar Chart' | 'Pie Chart' | 'Line Chart' | 'Area Chart' | 'Metric' | 'Scatter Chart' | 'Radar Chart' | 'Composed Chart' | 'Stacked Bar Chart'
    title: string;
    description?: string; // New field for semantic insight
    xAxis?: string;
    yAxis?: string; // For Composed/Scatter/Stacked, this represents the metric
    zAxis?: string; // For Scatter (bubble size) or secondary metric, or Stack Group
    config?: any;
}

export function discoverCharts(dataset: Dataset): SuggestedChart[] {
    const { columns, data } = dataset;

    if (!data || data.length === 0) return [];

    // Identify column types (approximate)
    const numericCols = columns.filter(col => {
        const val = data[0][col];
        const name = col.toLowerCase();
        // Exclude Year/Date/ID from being treated as a 'Metric'
        if (name.includes('year') || name.includes('date') || name.includes('id')) return false;
        return isNumeric(val);
    });

    const categoryCols = columns.filter(col => {
        const val = data[0][col];
        return isNaN(Number(val)) && typeof val === 'string'; // Simplistic check
    });

    // ---------------------------------------------------------
    // CURATED FINANCIAL DISCOVERY (Strict & High Quality)
    // ---------------------------------------------------------

    const suggestions: SuggestedChart[] = [];

    // KEY COLUMNS FINDER
    const findCol = (keywords: string[]) => {
        const matches = numericCols.filter(c => keywords.some(k => c.toLowerCase().includes(k)));
        matches.sort((a, b) => a.length - b.length || a.localeCompare(b));
        return matches[0];
    };

    const revCol = findCol(['revenue', 'sales', 'turnover']);
    const profCol = findCol(['profit', 'income', 'earnings', 'margin']);
    const expCol = findCol(['expense', 'cost', 'spend', 'budget']);
    const catCol = categoryCols.find(c => !c.toLowerCase().includes('date') && !c.toLowerCase().includes('year')) || categoryCols[0];
    const dateCol = categoryCols.find(c => c.toLowerCase().includes('date') || c.toLowerCase().includes('year')) || categoryCols[0];

    // 1. KPI CARDS (The "Big 3")
    const kpiMetrics = [revCol, profCol, expCol].filter(Boolean) as string[];
    // If we don't have enough specific finance metrics, fill with top numeric cols
    if (kpiMetrics.length < 3) {
        const others = numericCols.filter(c => !kpiMetrics.includes(c)).slice(0, 3 - kpiMetrics.length);
        kpiMetrics.push(...others);
    }

    kpiMetrics.forEach(col => {
        let total = 0;
        let trend = 0;

        // Robust calculation with parseNumericValue
        total = data.reduce((sum, row) => sum + parseNumericValue(row[col]), 0);

        // Trend Calculation
        if (dateCol && data.length > 1) {
            const sorted = [...data].sort((a, b) => (a[dateCol] > b[dateCol] ? 1 : -1));
            const mid = Math.floor(sorted.length / 2);
            const pastSum = sorted.slice(0, mid).reduce((sum, row) => sum + parseNumericValue(row[col]), 0);
            const recentSum = sorted.slice(mid).reduce((sum, row) => sum + parseNumericValue(row[col]), 0);

            if (pastSum !== 0) {
                trend = ((recentSum - pastSum) / pastSum) * 100;
            }
        }

        suggestions.push({
            id: crypto.randomUUID(),
            type: "KPI Header",
            title: `Total ${col}`,
            description: `Key Performance Indicator for ${col}.`,
            yAxis: col,
            config: { value: total, trend }
        });
    });

    // 2. THE "TOP 5" CHARTS (High Value Only)

    // Chart #1: Primary Metric Trend (Revenue)
    if (revCol && dateCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Area Chart",
            title: `${revCol} Trend`,
            description: `Visualizes the growth of ${revCol} over time using ${dateCol}.`,
            xAxis: dateCol,
            yAxis: revCol
        });
    }

    // Chart #2: Profitability Combo (Revenue vs Expense)
    if (revCol && expCol && dateCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Composed Chart",
            title: "Profitability: Revenue vs Expenses",
            description: `Compares ${revCol} (Bars) against ${expCol} (Line) to visualize margins.`,
            xAxis: dateCol,
            yAxis: revCol,
            zAxis: expCol
        });
    } else if (profCol && dateCol) {
        // Fallback if no expenses found
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Bar Chart",
            title: `${profCol} Analysis`,
            description: `Detailed look at ${profCol} performance over ${dateCol}.`,
            xAxis: dateCol,
            yAxis: profCol
        });
    }

    // Chart #3: Composition (Pie / Breakdown)
    if (revCol && catCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Pie Chart",
            title: `${revCol} by ${catCol}`,
            description: `Market share breakdown of ${revCol} distributed by ${catCol}.`,
            xAxis: catCol,
            yAxis: revCol
        });
    } else if (numericCols[0] && catCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Pie Chart",
            title: `${numericCols[0]} by ${catCol}`,
            description: `Distribution of ${numericCols[0]} across ${catCol}.`,
            xAxis: catCol,
            yAxis: numericCols[0]
        });
    }

    // Chart #4: Comparison (Bar Trend or Category)
    const secondaryMetric = kpiMetrics[1] || numericCols[1];
    if (secondaryMetric && catCol && catCol !== dateCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Bar Chart",
            title: `${secondaryMetric} by ${catCol}`,
            description: `Comparative view of ${secondaryMetric} across ${catCol}.`,
            xAxis: catCol,
            yAxis: secondaryMetric
        });
    } else if (secondaryMetric && dateCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Line Chart",
            title: `${secondaryMetric} History`,
            description: `Historical trend line for ${secondaryMetric}.`,
            xAxis: dateCol,
            yAxis: secondaryMetric
        });
    }

    // Chart #5: Deep Dive (Radar or Area)
    const tertiaryMetric = kpiMetrics[2] || numericCols[2];
    if (revCol && catCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Radar Chart",
            title: `${revCol} Distribution`,
            description: `Radar view of ${revCol} across different ${catCol}s.`,
            xAxis: catCol,
            yAxis: revCol
        });
    } else if (tertiaryMetric && dateCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Area Chart",
            title: `${tertiaryMetric} Growth`,
            description: `Growth trajectory for ${tertiaryMetric}.`,
            xAxis: dateCol,
            yAxis: tertiaryMetric
        });
    }

    // Prioritize Finance Metrics
    const priorityKeywords = ['revenue', 'profit', 'margin', 'expense', 'cost', 'net income', 'ebitda', 'cash flow'];

    return suggestions.sort((a, b) => {
        const aScore = priorityKeywords.reduce((acc, kw) => acc + (a.title.toLowerCase().includes(kw) ? 2 : 0), 0);
        const bScore = priorityKeywords.reduce((acc, kw) => acc + (b.title.toLowerCase().includes(kw) ? 2 : 0), 0);

        // Secondary sort: KPI Headers first
        if (a.type === 'KPI Header' && b.type !== 'KPI Header') return -1;
        if (b.type === 'KPI Header' && a.type !== 'KPI Header') return 1;

        if (aScore > bScore) return -1;
        if (bScore > aScore) return 1;
        return 0; // Keep existing order if equal
    });
}
