

import { Dataset } from "@/lib/dataset-store";
import { SuggestedChart } from "@/lib/chart-discovery";
import { parseNumericValue, inferColumnType, formatDisplayValue } from "./chart-utils";

export type AgentActionType = 'CREATE_CHART' | 'HIGHLIGHT' | 'FILTER' | 'NONE';

export interface AgentResponse {
    text: string;
    actionType: AgentActionType;
    chartProposal?: SuggestedChart; // If action is CREATE_CHART
    highlightIds?: string[];      // If action is HIGHLIGHT
}

export const processUserQuery = async (query: string, dataset: Dataset | undefined): Promise<AgentResponse> => {
    if (!dataset) {
        return { text: "Please select a dataset first so I can help you.", actionType: 'NONE' };
    }

    try {
        // Send column metadata + a small sample of data for the AI to "see" trends/values
        const sampleData = dataset.data.slice(0, 50);

        // Calculate "Big Picture" Summary Statistics
        const summary: Record<string, any> = {};
        dataset.columns.forEach(col => {
            const values = dataset.data.map(row => {
                const val = row[col];
                if (typeof val === 'string') {
                    const parsed = parseFloat(val.replace(/[$,]/g, ''));
                    return isNaN(parsed) ? null : parsed;
                }
                return typeof val === 'number' ? val : null;
            }).filter((v): v is number => v !== null);

            if (values.length > 0) {
                const maxIdx = values.indexOf(Math.max(...values));
                const minIdx = values.indexOf(Math.min(...values));

                // Try to find a "Category" or "Name" column to use as a label
                const labelCol = dataset.columns.find(c =>
                    c.toLowerCase().includes('name') ||
                    c.toLowerCase().includes('company') ||
                    c.toLowerCase().includes('category') ||
                    c.toLowerCase().includes('item')
                ) || dataset.columns[0];

                summary[col] = {
                    total: values.reduce((a, b) => a + b, 0),
                    avg: values.reduce((a, b) => a + b, 0) / values.length,
                    min: { value: Math.min(...values), label: dataset.data[minIdx]?.[labelCol] },
                    max: { value: Math.max(...values), label: dataset.data[maxIdx]?.[labelCol] },
                    count: dataset.data.length
                };
            }
        });

        // Calculate Time-Series Trends (Group by Year/Date if found)
        const timeSeries: Record<string, any> = {};
        const dateCol = dataset.columns.find(c => c.toLowerCase().includes('year') || c.toLowerCase().includes('date'));

        // Calculate Categorical Analysis (Group by Category/Sector if found)
        const categoryAnalysis: Record<string, any> = {};
        const catCol = dataset.columns.find(c =>
            c.toLowerCase().includes('sector') ||
            c.toLowerCase().includes('category') ||
            c.toLowerCase().includes('region') ||
            c.toLowerCase().includes('type') ||
            c.toLowerCase().includes('company') ||
            c.toLowerCase().includes('name') ||
            c.toLowerCase().includes('item')
        );

        dataset.data.forEach(row => {
            // Trend grouping
            if (dateCol) {
                const period = String(row[dateCol]);
                if (!timeSeries[period]) timeSeries[period] = {};
                dataset.columns.forEach(col => {
                    const val = row[col];
                    const num = typeof val === 'string' ? parseFloat(val.replace(/[$,]/g, '')) : (typeof val === 'number' ? val : NaN);
                    if (!isNaN(num)) timeSeries[period][col] = (timeSeries[period][col] || 0) + num;
                });
            }

            // Categorical grouping
            if (catCol) {
                const category = String(row[catCol]);
                if (!categoryAnalysis[category]) categoryAnalysis[category] = {};
                dataset.columns.forEach(col => {
                    const val = row[col];
                    const num = typeof val === 'string' ? parseFloat(val.replace(/[$,]/g, '')) : (typeof val === 'number' ? val : NaN);
                    if (!isNaN(num)) categoryAnalysis[category][col] = (categoryAnalysis[category][col] || 0) + num;
                });
            }
        });

        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query,
                dataset: {
                    name: dataset.name,
                    columns: dataset.columns,
                    sampleData: sampleData,
                    summary: summary,
                    timeSeries: timeSeries,
                    categoryAnalysis: categoryAnalysis
                }
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            return { text: errorData.text || "I encountered an error.", actionType: 'NONE' };
        }

        return await response.json();
    } catch (error) {
        console.error("Agent Engine Error:", error);
        return { text: "I'm having trouble connecting to my AI right now. Please try again later.", actionType: 'NONE' };
    }
};


export interface ChartExplanationResult {
    summary: string;
    insight: string;
    prediction?: string;
    cagr?: string;
    volatility?: string;
    anomalies?: string;
    isLocal?: boolean;
}

const generateLocalInsight = (chart: any, data: any[], value?: number, userLevel: string = 'beginner'): ChartExplanationResult => {
    const isKPI = chart.type === 'KPI Header' || chart.type === 'Metric';
    const valType = inferColumnType(chart.yAxis);

    if (isKPI) {
        const displayVal = formatDisplayValue(value || 0, valType);
        return {
            summary: `This chart shows the total ${chart.yAxis} for the selected period.`,
            insight: `The current value is ${displayVal}. This is a consolidated snapshot of your dataset's performance.`
        };
    }

    if (!data || data.length === 0) {
        return { summary: "No data available.", insight: "Please check your dataset selection." };
    }

    // Sort data for analysis
    const sortedData = [...data].sort((a, b) => b.value - a.value);
    const topItem = sortedData[0];
    const bottomItem = sortedData[sortedData.length - 1];
    const total = data.reduce((sum, item) => sum + (item.value || 0), 0);
    const avg = total / data.length;

    // Variance and Standard Deviation
    const variance = data.reduce((acc, d) => acc + Math.pow((d.value || 0) - avg, 2), 0) / data.length;
    const stdDev = Math.sqrt(variance);

    const isTime = chart.xAxis && (chart.xAxis.toLowerCase().includes('date') || chart.xAxis.toLowerCase().includes('year'));

    if (isTime) {
        // Trend Analysis
        const first = data[0].value;
        const last = data[data.length - 1].value;
        const diff = last - first;
        const trend = diff > 0 ? "growing" : (diff < 0 ? "declining" : "stable");
        const changePct = first !== 0 ? ((diff / Math.abs(first)) * 100).toFixed(1) : "0";

        let cagr: string | undefined;
        let volatility: string | undefined;
        let anomalies: string | undefined;

        if (userLevel === 'expert') {
            const periods = data.length - 1;
            if (periods > 0 && first > 0 && last > 0) {
                const cagrCalc = ((Math.pow(last / first, 1 / periods) - 1) * 100).toFixed(2);
                cagr = `${Number(cagrCalc) >= 0 ? '+' : ''}${cagrCalc}% CAGR (${data.length} periods)`;
            }
            volatility = `±${formatDisplayValue(stdDev, valType)} (Std Dev)`;

            // Outliers > 1.8 sigma away from mean
            const outliers = data.filter(d => Math.abs((d.value || 0) - avg) > (1.8 * stdDev));
            if (outliers.length > 0) {
                anomalies = `${outliers.length} anomalous period(s) detected: ${outliers.map(o => `${o.name} (${formatDisplayValue(o.value, valType)})`).join(', ')}`;
            }
        }

        return {
            summary: userLevel === 'expert'
                ? `Temporal time-series analysis across ${data.length} intervals for ${chart.yAxis}. Mean: ${formatDisplayValue(avg, valType)}.`
                : `This ${chart.type} tracks ${chart.yAxis} over time across ${data.length} periods.`,
            insight: userLevel === 'expert'
                ? `Trend trajectory is ${trend} with overall net variance of ${changePct}%. Peak observation is ${formatDisplayValue(topItem.value, valType)} at ${topItem.name}. Standard deviation indicates ${stdDev > avg * 0.3 ? 'high variance' : 'stable variance'}.`
                : `The trend is currently ${trend}, with a ${changePct}% change from start to finish. The peak was ${formatDisplayValue(topItem.value, valType)} at ${topItem.name}.`,
            cagr,
            volatility,
            anomalies
        };
    } else {
        // Categorical Analysis
        const topPct = total !== 0 ? ((topItem.value / total) * 100).toFixed(1) : "0";
        let volatility: string | undefined;
        let anomalies: string | undefined;

        if (userLevel === 'expert') {
            volatility = `±${formatDisplayValue(stdDev, valType)} (Spread)`;
            const outliers = data.filter(d => Math.abs((d.value || 0) - avg) > (2 * stdDev));
            if (outliers.length > 0) {
                anomalies = `Category outlier: ${outliers.map(o => `${o.name} (${formatDisplayValue(o.value, valType)})`).join(', ')}`;
            }
        }

        return {
            summary: `This ${chart.type} compares ${chart.yAxis} across different ${chart.xAxis} categories.`,
            insight: `"${topItem.name}" is the clear leader, contributing ${topPct}% to the total. The gap between top and bottom performers is ${formatDisplayValue(topItem.value - bottomItem.value, valType)}.`,
            volatility,
            anomalies
        };
    }
};

export const getChartExplanation = async (
    chart: any,
    data: any[],
    metricValue?: number,
    withFuture?: boolean,
    userLevel: string = 'beginner'
): Promise<ChartExplanationResult> => {
    try {
        const response = await fetch('/api/explain-chart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chartTitle: chart.title,
                chartType: chart.type,
                xAxis: chart.xAxis,
                yAxis: chart.yAxis,
                data: data,
                value: metricValue,
                withFuture: withFuture,
                userLevel: userLevel
            }),
        });

        if (!response.ok) {
            // Fallback to local insight if API fails (e.g. missing key or rate limit)
            const local = generateLocalInsight(chart, data, metricValue, userLevel);
            return { ...local, isLocal: true };
        }

        const result = await response.json();
        return {
            summary: result.summary || "No description available.",
            insight: result.insight || "No specific insight detected.",
            prediction: result.prediction,
            cagr: result.cagr,
            volatility: result.volatility,
            anomalies: result.anomalies
        };
    } catch (error) {
        console.error("Agent Explanation Error:", error);
        const local = generateLocalInsight(chart, data, metricValue, userLevel);
        return { ...local, isLocal: true };
    }
};
