import { WidgetItem } from "@/components/dashboard/grid";
import { Dataset } from "./dataset-store";
import { parseNumericValue } from "./chart-utils";

export function generateInsight(item: WidgetItem, dataset: Dataset, metricValue?: number): string {
    if (!dataset || !dataset.data || dataset.data.length === 0) {
        return "No data available to generate insights.";
    }

    const { type, title, xAxis, yAxis, zAxis, config } = item;
    const data = dataset.data;

    // Helper to format numbers using the robust utility
    const fmt = (n: number) => {
        // Simple heuristic: if likely currency, use that. For now default to standard concise.
        if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
        if (n >= 1000) return `$${(n / 1000).toFixed(1)}K`;
        return `$${n.toFixed(0)}`;
    };

    // 1. KPI / Metric Insight
    if (type === 'Metric' || type === 'KPI Header') {
        // Use the passed pre-calculated value if available, else fallback to config (which is often static/0)
        const val = metricValue !== undefined ? metricValue : (config?.value || 0);
        const trend = config?.trend || 0;

        // Clean title to avoid "Total Total" if the title already has it
        const cleanTitle = title.replace(/^Total\s+/i, '');

        if (trend !== 0) {
            const direction = trend > 0 ? "increased" : "decreased";
            return `${cleanTitle} has ${direction} by ${Math.abs(trend).toFixed(1)}% compared to the previous period. The current total stands at ${fmt(val)}.`;
        }
        return `The total ${cleanTitle} is currently ${fmt(val)}.`;
    }

    // 2. Trend Charts (Area, Line)
    if ((type === 'Area Chart' || type === 'Line Chart') && xAxis && yAxis) {
        // Calculate Growth
        const first = parseNumericValue(data[0][yAxis]);
        const last = parseNumericValue(data[data.length - 1][yAxis]);
        const growth = ((last - first) / first) * 100;

        let insight = `Over the observed period, ${yAxis} started at ${fmt(first)} and reached ${fmt(last)}. `;
        if (growth > 0) {
            insight += `This represents a strong positive trend of +${growth.toFixed(1)}%.`;
        } else {
            insight += `This indicates a decline of ${growth.toFixed(1)}%.`;
        }

        if (zAxis) {
            // Comparison logic
            const firstZ = parseNumericValue(data[0][zAxis]);
            const lastZ = parseNumericValue(data[data.length - 1][zAxis]);
            insight += ` Meanwhile, ${zAxis} moved from ${fmt(firstZ)} to ${fmt(lastZ)}.`;
        }

        return insight;
    }

    // 3. Categorical Charts (Bar, Pie)
    if ((type === 'Bar Chart' || type === 'Pie Chart') && xAxis && yAxis) {
        // Find Max and Min
        // Simple aggregation map
        let maxVal = -Infinity;
        let maxCat = "";
        let total = 0;

        const agg: Record<string, number> = {};
        data.forEach(row => {
            const cat = String(row[xAxis]);
            const val = parseNumericValue(row[yAxis]);
            agg[cat] = (agg[cat] || 0) + val;
            total += val;
        });

        Object.entries(agg).forEach(([cat, val]) => {
            if (val > maxVal) {
                maxVal = val;
                maxCat = cat;
            }
        });

        const pct = ((maxVal / total) * 100).toFixed(1);

        if (type === 'Pie Chart') {
            return `${maxCat} is the dominant segment, accounting for ${pct}% of the total ${yAxis}. This highlights its critical contribution to the overall metric.`;
        }

        return `${maxCat} leads the performance with ${fmt(maxVal)}, contributing ${pct}% to the total. This outperforms other categories significantly.`;
    }

    // 4. Radar Chart
    if (type === 'Radar Chart' && xAxis && yAxis) {
        return `The ${title} chart shows the distribution of ${yAxis} across key dimensions. A balanced shape would indicate uniform performance, while spikes highlight specific areas of strength.`;
    }

    return `This chart visualizes ${title} to provide a clear view of performance metrics.`;
}
