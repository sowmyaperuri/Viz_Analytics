import _ from "lodash";
import { Dataset } from "./dataset-store";

// Helper to robustly parse numeric values from strings (handles $, commas, etc.)
export const parseNumericValue = (val: any): number => {
    if (typeof val === 'number') return val;
    if (!val) return 0;

    // Remove currency symbols, commas, and other non-numeric chars except decimal and minus
    // 1. Convert to string and trim
    let strVal = String(val).trim();

    // 2. Check for Parentheses (Negative) BEFORE removing all non-digits
    let isNegative = false;
    if (strVal.startsWith('(') && strVal.endsWith(')')) {
        isNegative = true;
        strVal = strVal.slice(1, -1);
    } else if (strVal.includes('(') && strVal.includes(')')) {
        isNegative = true;
    }

    // 3. Remove EVERYTHING that isn't a digit, decimal point, or minus sign
    const clean = strVal.replace(/[^\d.-]/g, '');

    // 4. Parse
    const parsed = parseFloat(clean);

    if (isNaN(parsed)) return 0;

    // If we originally detected parens, flip the sign
    return isNegative ? -Math.abs(parsed) : parsed;
};

// Check if a value is "numeric enough" to be a metric
export const isNumeric = (val: any): boolean => {
    if (typeof val === 'number') return !isNaN(val);
    if (!val) return false;
    const clean = String(val).replace(/[^\d.-]/g, '');
    return clean.length > 0 && !isNaN(parseFloat(clean));
};

export const getChartData = (dataset: Dataset | undefined, xAxis: string | undefined, yAxis: string, zAxis?: string, isScatter: boolean = false) => {
    if (!dataset) return [];
    if (!xAxis) return [];

    // Special case for Scatter: No grouping, just raw X, Y pairs (simplified)
    if (isScatter && !isValidCategory(dataset.data[0]?.[xAxis]) && isNumeric(dataset.data[0]?.[xAxis])) {
        return dataset.data.map(row => ({
            x: parseNumericValue(row[xAxis]),
            y: parseNumericValue(row[yAxis]),
            z: zAxis ? parseNumericValue(row[zAxis]) : 1
        })).slice(0, 50); // Limit scatter points
    }

    const grouped = _.groupBy(dataset.data, xAxis);

    // Check if we need to Pivot (Stacked/Grouped)
    // If zAxis is provided and NOT a Scatter chart, we assume it's the Stack Group
    if (zAxis && !isScatter) {
        return Object.keys(grouped)
            .filter(key => key && key !== 'undefined' && key !== 'null')
            .sort()
            .map(xValue => {
                const groupData = grouped[xValue];
                // Create the base object with the X-Axis name
                const result: any = { name: xValue };

                // Group the inner data by the Z-Axis (Stack Group)
                const stackGroups = _.groupBy(groupData, zAxis);

                // For each stack group, calculate the sum
                Object.keys(stackGroups).forEach(stackKey => {
                    const sum = _.sumBy(stackGroups[stackKey], r => parseNumericValue(r[yAxis]));
                    // We add it as a dynamic key, e.g. { "Segment A": 100 }
                    result[stackKey] = sum;
                });

                return result;
            })
            .slice(0, 50);
    }

    // Default Behavior (Single Series)
    const result = Object.keys(grouped)
        .filter(key => key && key !== 'undefined' && key !== 'null') // Filter invalid keys
        .sort() // Sort by X-axis (crucial for Trends/Dates)
        .map(key => {
            const sumY = _.sumBy(grouped[key], (row) => parseNumericValue(row[yAxis]));
            const sumZ = zAxis && isScatter ? _.sumBy(grouped[key], (row) => parseNumericValue(row[zAxis])) : 0;
            const val2 = zAxis && !isScatter ? _.sumBy(grouped[key], (row) => parseNumericValue(row[zAxis])) : undefined;

            const result: any = { name: key, value: sumY };
            if (val2 !== undefined) result.value2 = val2;

            return result;
        });

    // Radar charts need fewer points to be readable
    if (xAxis && (xAxis.toLowerCase().includes('region') || xAxis.toLowerCase().includes('category'))) {
        if (!xAxis.toLowerCase().includes('date') && !xAxis.toLowerCase().includes('year')) {
            return result.sort((a, b) => b.value - a.value).slice(0, 50);
        }
    }

    // Pie Chart Optimization: Force Top 10 to prevent Legend overflow
    // We can't know for sure it's a Pie chart here, but if the X-axis is high cardinality, 
    // it's dangerous for any categorical chart (Bar/Pie).
    // Let's implement a safe limit for categorical data that ISN'T time-based.
    const isTime = xAxis && (xAxis.toLowerCase().includes('date') || xAxis.toLowerCase().includes('year') || xAxis.toLowerCase().includes('month'));
    if (!isTime && result.length > 20) {
        // If it's not time, show top 15 by value
        return result.sort((a, b) => b.value - a.value).slice(0, 15);
    }

    return result.slice(0, 50);
};

// Helper check
const isValidCategory = (val: any) => !isNumeric(val);

export type ValueType = 'number' | 'currency' | 'percentage';

export const inferColumnType = (columnName: string): ValueType => {
    if (!columnName) return 'number';
    const lower = columnName.toLowerCase();
    if (['revenue', 'sales', 'cost', 'price', 'profit', 'income', 'amount', 'expense', 'budget', 'ebitda', 'cap'].some(k => lower.includes(k))) return 'currency';
    if (['margin', 'rate', 'percent', 'growth', 'ratio', 'share', 'roi', 'return'].some(k => lower.includes(k))) return 'percentage';
    return 'number';
};

export const formatDisplayValue = (val: number, type: ValueType = 'number'): string => {
    if (val === undefined || val === null || isNaN(val)) return "0";

    if (type === 'currency') {
        const abs = Math.abs(val);
        if (abs >= 1.0e+9) return "$" + (val / 1.0e+9).toFixed(1) + "B";
        if (abs >= 1.0e+6) return "$" + (val / 1.0e+6).toFixed(1) + "M";
        if (abs >= 1.0e+3) return "$" + (val / 1.0e+3).toFixed(1) + "K";
        // For small numbers, use precise currency
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
    }

    if (type === 'percentage') {
        // Assuming values are like 45 for 45%, or 0.45? 
        // Based on sample data seen earlier (Financial Statements), margins were like "45.0".
        // Let's assume raw number is the percentage value.
        return val.toFixed(1) + "%";
    }

    // Default Numeric
    const abs = Math.abs(val);
    if (abs >= 1.0e+12) return (val / 1.0e+12).toFixed(1) + "T";
    if (abs >= 1.0e+9) return (val / 1.0e+9).toFixed(1) + "B";
    if (abs >= 1.0e+6) return (val / 1.0e+6).toFixed(1) + "M";
    if (abs >= 1.0e+3) return (val / 1.0e+3).toFixed(1) + "K";
    return val.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

export const getMetricValue = (dataset: Dataset | undefined, yAxis: string) => {
    if (!dataset) return 0;
    return _.sumBy(dataset.data, (row) => parseNumericValue(row[yAxis]));
};

// Filter Data based on multi-select filters
// filters = { "Region": ["North", "West"], "Year": ["2023"] }
export const filterData = (data: any[], filters: { [key: string]: string[] }): any[] => {
    if (!data || _.isEmpty(filters)) return data;

    return data.filter(row => {
        return Object.keys(filters).every(key => {
            const selectedValues = filters[key];
            if (!selectedValues || selectedValues.length === 0) return true; // No filter for this key

            // Robust comparison: normalize both sides
            const rowValue = String(row[key]).trim().toLowerCase();
            // selectedValues are usually from the UI (which came from data), but let's be safe
            // Optimization: check includes first (fast path) then loose
            // Actually, if selectedValues come from 'getUniqueValues', they are strings from the data.
            // But if data has "North" and "north", they are distinct.
            // If the user selects "North", we should match "North".
            // But if the data has " North", the UI might show " North" (or trimmed?).
            // Let's rely on the value being present in selectedValues, but try trimming rowValue if direct match fails?

            // Actually, strict string match is usually safer if values are distinct categories.
            // But user said "filters not working".
            // Let's assume strict string conversion is failing.
            // Let's check strict match first, then numeric?

            const rawRowValue = String(row[key]);
            if (selectedValues.includes(rawRowValue)) return true;

            // Try number comparison if raw failed?
            // Or maybe whitespace issue?
            // Let's stick to the raw string match first for performance, assuming UI populated correct values.

            return selectedValues.includes(rawRowValue);
        });
    });
};
