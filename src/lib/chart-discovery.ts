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
    hierarchy?: string[];
    tag?: string; // e.g. 'CORRELATION ANALYSIS' | 'RADIAL SPREAD'
    isExpert?: boolean;
}

export function discoverCharts(
    dataset: Dataset,
    preferredMetrics?: string[],
    preferredDimensions?: string[],
    userLevel: string = 'beginner'
): SuggestedChart[] {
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

    // KEY COLUMNS FINDER (Prioritize User Selection)
    const findCol = (keywords: string[], preferenceIndex: number = 0) => {
        // If user selected specific metrics, use them by index
        if (preferredMetrics && preferredMetrics.length > preferenceIndex) {
            return preferredMetrics[preferenceIndex];
        }
        const matches = numericCols.filter(c => keywords.some(k => c.toLowerCase().includes(k)));
        matches.sort((a, b) => a.length - b.length || a.localeCompare(b));
        return matches[0];
    };

    // Use preferred dimensions if available
    const primaryDateCol = (preferredDimensions && preferredDimensions.find(c => c.toLowerCase().includes('date') || c.toLowerCase().includes('year')))
        || categoryCols.find(c => c.toLowerCase().includes('date') || c.toLowerCase().includes('year'))
        || categoryCols[0];

    const primaryCatCol = (preferredDimensions && preferredDimensions.find(c => c !== primaryDateCol))
        || (preferredDimensions && preferredDimensions[0])
        || categoryCols.find(c => !c.toLowerCase().includes('date') && !c.toLowerCase().includes('year'))
        || categoryCols[0];

    // If preferredMetrics exist, map them to logical slots
    const revCol = preferredMetrics && preferredMetrics.length > 0 ? preferredMetrics[0] : findCol(['revenue', 'sales', 'turnover']);
    const profCol = preferredMetrics && preferredMetrics.length > 1 ? preferredMetrics[1] : findCol(['profit', 'income', 'earnings', 'margin']);
    const expCol = preferredMetrics && preferredMetrics.length > 2 ? preferredMetrics[2] : findCol(['expense', 'cost', 'spend', 'budget']);

    const catCol = primaryCatCol;
    const dateCol = primaryDateCol;

    // --- HIERARCHY DETECTION ---
    const getHierarchy = (primaryCol: string) => {
        const lower = primaryCol.toLowerCase();

        // Time Hierarchy
        if (lower.includes('year') || lower.includes('date')) {
            const h = [primaryCol, 'Quarter', 'Month', 'Date'].filter(c => columns.includes(c));
            return h.length > 1 ? h : undefined;
        }

        // Geography Hierarchy
        if (lower.includes('region') || lower.includes('state') || lower.includes('country')) {
            const h = [primaryCol, 'State', 'City', 'Location', 'Branch'].filter(c => columns.includes(c));
            // Add cross-dimension if narrow
            if (h.length === 1 && columns.includes('Company')) h.push('Company');
            return h.length > 1 ? h : undefined;
        }

        // Product/Category/Company Hierarchy
        if (lower.includes('sector') || lower.includes('category') || lower.includes('department') || lower.includes('company')) {
            const h = [primaryCol, 'Sector', 'Category', 'Sub-Category', 'Product Name', 'Product', 'Item'].filter(c => columns.includes(c));
            return h.length > 1 ? h : undefined;
        }

        // Management Hierarchy
        if (lower.includes('manager') || lower.includes('division')) {
            const h = [primaryCol, 'Team', 'Employee', 'Name'].filter(c => columns.includes(c));
            return h.length > 1 ? h : undefined;
        }

        return undefined;
    };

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

        // Trend Calculation (Last vs Previous Period preferred)
        if (dateCol && data.length > 1) {
            // Sort by date property
            const sorted = [...data].sort((a, b) => {
                const dateA = new Date(a[dateCol]).getTime();
                const dateB = new Date(b[dateCol]).getTime();
                // Fallback to string comparison if invalid date
                if (isNaN(dateA) || isNaN(dateB)) return String(a[dateCol]).localeCompare(String(b[dateCol]));
                return dateA - dateB;
            });

            const mid = Math.floor(sorted.length / 2);
            // First half vs Second half is a simple approximation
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
            description: `Visualizes the growth of ${revCol} over time using ${dateCol}. Supports drill-down into companies and categories.`,
            xAxis: dateCol,
            yAxis: revCol,
            hierarchy: getHierarchy(dateCol)
        });
    }

    // Chart #2: Profitability Combo (Revenue vs Expense) - REMOVED due to rendering instability
    // We rely on the Area Chart Comparison (Bonus Chart) for this now.
    if (profCol && dateCol) {
        // Just Profit Trend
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
            yAxis: revCol,
            hierarchy: getHierarchy(catCol)
        });
    } else if (numericCols[0] && catCol) {
        suggestions.push({
            id: crypto.randomUUID(),
            type: "Pie Chart",
            title: `${numericCols[0]} by ${catCol}`,
            description: `Distribution of ${numericCols[0]} across ${catCol}. Supports drill-down.`,
            xAxis: catCol,
            yAxis: numericCols[0],
            hierarchy: getHierarchy(catCol)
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
            yAxis: secondaryMetric,
            hierarchy: getHierarchy(catCol)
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
    }

    // EXPERT-ONLY ADVANCED ANALYTICAL VISUALIZATIONS
    if (userLevel === 'expert') {
        // 1. Scatter Chart (Correlation Analysis between top 2 numeric metrics)
        if (numericCols.length >= 2) {
            const m1 = preferredMetrics?.[0] || revCol || numericCols[0];
            const m2 = preferredMetrics?.[1] || secondaryMetric || numericCols[1];
            if (m1 && m2 && m1 !== m2) {
                suggestions.push({
                    id: crypto.randomUUID(),
                    type: "Scatter Chart",
                    title: `${m1} vs ${m2} Correlation`,
                    description: `Dispersion scatter plot evaluating statistical correlation, clustering, and outlier anomalies between ${m1} and ${m2}.`,
                    xAxis: m1,
                    yAxis: m2,
                    tag: "CORRELATION ANALYSIS",
                    isExpert: true
                });
            }
        }

        // 2. Dual-Axis Composed Chart (Bar + Line for variance)
        if (numericCols.length >= 2 && dateCol) {
            const primary = revCol || numericCols[0];
            const secondary = secondaryMetric || numericCols[1];
            if (primary && secondary && primary !== secondary) {
                suggestions.push({
                    id: crypto.randomUUID(),
                    type: "Composed Chart",
                    title: `${primary} & ${secondary} Dual Variance`,
                    description: `Dual-axis time-series tracking volume momentum of ${primary} against secondary indicator ${secondary}.`,
                    xAxis: dateCol,
                    yAxis: primary,
                    zAxis: secondary,
                    tag: "DUAL-AXIS VARIANCE",
                    isExpert: true
                });
            }
        }

        // 3. Multi-Axis Radar Profile
        if (catCol && revCol) {
            suggestions.push({
                id: crypto.randomUUID(),
                type: "Radar Chart",
                title: `${revCol} Radial Spread`,
                description: `Multi-variable radial distribution comparing ${revCol} across ${catCol} segments for portfolio balance.`,
                xAxis: catCol,
                yAxis: revCol,
                tag: "RADIAL DISTRIBUTION",
                isExpert: true
            });
        }
    }

    // Prioritize Finance Metrics & Preferred Metrics
    const priorityKeywords = ['revenue', 'profit', 'margin', 'expense', 'cost', 'net income', 'ebitda', 'cash flow'];

    return suggestions.sort((a, b) => {
        // Boost score if the chart uses a preferred metric
        const aPreferred = preferredMetrics?.some(m => a.yAxis === m || a.zAxis === m || a.title.includes(m)) ? 5 : 0;
        const bPreferred = preferredMetrics?.some(m => b.yAxis === m || b.zAxis === m || b.title.includes(m)) ? 5 : 0;

        const aScore = priorityKeywords.reduce((acc, kw) => acc + (a.title.toLowerCase().includes(kw) ? 2 : 0), 0) + aPreferred;
        const bScore = priorityKeywords.reduce((acc, kw) => acc + (b.title.toLowerCase().includes(kw) ? 2 : 0), 0) + bPreferred;

        // Secondary sort: KPI Headers first
        if (a.type === 'KPI Header' && b.type !== 'KPI Header') return -1;
        if (b.type === 'KPI Header' && a.type !== 'KPI Header') return 1;

        // Boost expert charts for expert users
        if (userLevel === 'expert') {
            if (a.isExpert && !b.isExpert) return -1;
            if (!a.isExpert && b.isExpert) return 1;
        }

        if (aScore > bScore) return -1;
        if (bScore > aScore) return 1;
        return 0; // Keep existing order if equal
    });
}
