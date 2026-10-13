"use client";

import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
    LineChart,
    Line,
    ComposedChart,
    ScatterChart,
    Scatter,
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Legend
} from "recharts";
import { useTheme } from "next-themes";
import _ from "lodash";
import { formatDisplayValue, inferColumnType } from "@/lib/chart-utils";

// Premium Color Palette Extended
const COLORS = [
    "#3b82f6", // Blue
    "#8b5cf6", // Violet
    "#ec4899", // Pink
    "#10b981", // Emerald
    "#f59e0b", // Amber
    "#06b6d4", // Cyan
    "#ef4444", // Red
    "#6366f1", // Indigo
    "#84cc16", // Lime
    "#e11d48", // Rose
    "#14b8a6", // Teal
    "#f97316", // Orange
    "#a855f7", // Purple
    "#22c55e", // Green
    "#0ea5e9", // Sky
    "#d946ef", // Fuchsia
    "#f43f5e", // Rose Red
    "#64748b", // Slate
    "#8b5cf6", // Violet (Repeat shifted slightly if needed, but lets add more nuances)
    "#c026d3", // Fuchsia Dark
    "#4f46e5", // Indigo Dark
    "#059669", // Emerald Dark
    "#d97706", // Amber Dark
    "#db2777", // Pink Dark
    "#0891b2", // Cyan Dark
    "#2563eb", // Blue Dark
    "#475569", // Slate Dark
    "#9333ea", // Purple Dark
    "#65a30d", // Lime Dark
    "#ca8a04", // Yellow Dark
];
// ... (rest of imports/interfaces same)



interface ChartRendererProps {
    item: any;
    data: any[]; // Aggregated Data
    metricValue?: number; // Pre-calculated metric
    onElementClick?: (column: string, value: any) => void;
}

const CustomTooltip = ({ active, payload, label, item }: any) => {
    if (active && payload && payload.length) {
        // ... (existing tooltip logic)
        // Infer type from the payload or item
        // Payload comes from Recharts (name, value, dataKey). 
        // We can infer from dataKey which is the column name.
        const type = inferColumnType(payload[0].name);

        return (
            <div className="rounded-lg border bg-background/95 backdrop-blur-sm p-3 shadow-xl ring-1 ring-black/5 dark:ring-white/10">
                <p className="mb-1 text-xs font-semibold text-muted-foreground">{label}</p>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0].color || COLORS[0] }} />
                    <p className="font-bold text-primary">
                        {typeof payload[0].value === 'number'
                            ? formatDisplayValue(payload[0].value, type)
                            : payload[0].value}
                    </p>
                </div>
            </div>
        );
    }
    return null;
};

export function ChartRenderer({ item, data, metricValue, onElementClick }: ChartRendererProps) {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    // Helper to handle clicks
    // Tries to find the dimension column (X-axis) and the value
    const handleClick = (clickedData: any) => {
        if (!onElementClick) return;

        // 1. Try to find name in the clicked object (Standard for Bar/Pie/Radar)
        if (clickedData && clickedData.name && item.xAxis) {
            onElementClick(item.xAxis, clickedData.name);
            return;
        }

        // 2. Try to find activeLabel from the event (Standard for Line/Area on the chart area)
        if (clickedData && clickedData.activeLabel && item.xAxis) {
            onElementClick(item.xAxis, clickedData.activeLabel);
            return;
        }

        // 3. Fallback for specific points/dots
        if (clickedData && clickedData.payload && clickedData.payload.name && item.xAxis) {
            onElementClick(item.xAxis, clickedData.payload.name);
            return;
        }
    };

    // Style for clickable elements
    const cursorStyle = onElementClick ? { cursor: 'pointer' } : {};

    // CHECK FOR EMPTY DATA
    // We check if data exists and has some non-zero values for charts that need it.
    const hasData = data && data.length > 0;
    const hasNonZero = hasData && data.some(d => d.value !== 0 && d.value !== "0");

    if ((!hasData || !hasNonZero) && item.type !== 'KPI Header' && item.type !== 'Metric') {
        return (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center text-muted-foreground bg-muted/10 rounded-xl border border-dashed border-muted">
                <p className="text-sm font-semibold mb-1">No Data Available</p>
                <p className="text-xs max-w-[180px]">
                    Check if key columns "{item.yAxis}" or "{item.xAxis}" exist in the dataset and contain numeric values.
                </p>
            </div>
        );
    }

    const renderChartWithDescription = (chartComponent: React.ReactNode) => {
        // ALWAYS wrap in a flex container with min-h-0 to prevent Recharts "height: -1" crashes.
        // This ensures the ResponsiveContainer always has a calculated height from the parent.
        return (
            <div className="flex flex-col h-full w-full min-w-0 min-h-0">
                <div className="flex-1 min-h-0 w-full h-full relative">
                    {chartComponent}
                </div>
                {item.description && (
                    <div className="mt-2 px-2 py-1 bg-muted/30 rounded text-[10px] text-muted-foreground border border-white/5 text-center leading-tight">
                        {item.description}
                    </div>
                )}
            </div>
        );
    };

    // Infer Global/Primary Type for Axes
    const yAxisType = item.yAxis ? inferColumnType(item.yAxis) : 'number';

    // 1. Metric Card
    if (item.type === 'Metric') {
        return (
            <div className="h-full flex flex-col items-center justify-center p-4">
                <div className="relative">
                    <div className="absolute -inset-1 rounded-full bg-primary/20 blur-xl opacity-50" />
                    <div className="relative text-3xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-500 text-center">
                        {typeof metricValue === 'number' ? formatDisplayValue(metricValue, yAxisType) : (metricValue || 0)}
                    </div>
                </div>
                <p className="mt-2 text-[10px] md:text-xs font-medium text-muted-foreground uppercase tracking-widest text-center px-2">
                    {item.title}
                </p>
            </div>
        );
    }

    // 9. Stacked Bar Chart
    if (item.type === 'Stacked Bar Chart') {
        // Collect keys from data that are NOT 'name'
        const keys = data.length > 0 ? Object.keys(data[0]).filter(k => k !== 'name') : [];

        // For stacked, we infer type from the FIRST stack key (usually enough if they are similar metrics)
        // Or we could infer from yAxis if provided in item prop (but for stacked, yAxis prop might be just the category?)
        const stackType = keys.length > 0 ? inferColumnType(keys[0]) : 'number';

        return (
            <div className="flex flex-col h-full w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
                    <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                        <XAxis
                            dataKey="name"
                            stroke={textColor}
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            dy={10}
                        />
                        <YAxis
                            stroke={textColor}
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(val) => formatDisplayValue(val, stackType)}
                        />
                        <Tooltip cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }} content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                        {keys.map((key, index) => (
                            <Bar
                                key={key}
                                dataKey={key}
                                stackId="a"
                                fill={COLORS[index % COLORS.length]}
                                radius={[0, 0, 0, 0]} // Middle bars square
                                animationDuration={500}
                                onClick={(data) => handleClick(data)}
                                style={cursorStyle}
                            />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
                {/* Description Footer */}
                {item.description && (
                    <div className="mt-2 px-2 py-1 bg-muted/30 rounded text-[10px] text-muted-foreground border border-white/5 text-center leading-tight">
                        {item.description}
                    </div>
                )}
            </div>
        );
    }

    // 2. Bar Chart
    if (item.type === 'Bar Chart') {
        return renderChartWithDescription(
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
                <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                        <linearGradient id={`colorBar-${item.i}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.9} />
                            <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0.4} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                        dataKey="name"
                        stroke={textColor}
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        dy={10}
                    />
                    <YAxis
                        stroke={textColor}
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(val) => formatDisplayValue(val, yAxisType)}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }} />
                    <Bar
                        dataKey="value"
                        fill={`url(#colorBar-${item.i})`}
                        radius={[6, 6, 0, 0]}
                        animationDuration={500}
                        onClick={(data) => handleClick(data)}
                        style={cursorStyle}
                    />
                </BarChart>
            </ResponsiveContainer>
        );
    }

    // 3. Area Chart
    if (item.type === 'Area Chart') {
        return renderChartWithDescription(
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
                <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                        <linearGradient id={`colorArea-${item.i}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS[1]} stopOpacity={0.4} />
                            <stop offset="95%" stopColor={COLORS[1]} stopOpacity={0.05} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke={textColor} fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => formatDisplayValue(val, yAxisType)} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke={COLORS[0]}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill={`url(#colorArea-${item.i})`}
                        name={item.yAxis}
                        animationDuration={500}
                        onClick={(data) => handleClick(data)}
                        style={cursorStyle}
                    />
                    {/* Support for Secondary Metric (Comparison) */}
                    {(item.zAxis || data[0]?.value2 !== undefined) && (
                        <Area
                            type="monotone"
                            dataKey="value2"
                            stroke={COLORS[2]} // Pink/Red for contrast
                            strokeWidth={2}
                            fillOpacity={0.6}
                            fill={COLORS[2]}
                            name={item.zAxis || "Secondary"}
                            animationDuration={500}
                            onClick={(data) => handleClick(data)}
                            style={cursorStyle}
                        />
                    )}
                </AreaChart>
            </ResponsiveContainer>
        );
    }

    // 4. Line Chart
    if (item.type === 'Line Chart') {
        return renderChartWithDescription(
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
                <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke={textColor} fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => formatDisplayValue(val, yAxisType)} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={COLORS[3]}
                        strokeWidth={3}
                        dot={{ r: 4, fill: COLORS[3], strokeWidth: 0 }}
                        activeDot={{ r: 6 }}
                        animationDuration={500}
                        onClick={(data) => handleClick(data)}
                        style={cursorStyle}
                    />
                </LineChart>
            </ResponsiveContainer>
        );
    }

    // 5. Composed Chart
    if (item.type === 'Composed Chart') {
        return renderChartWithDescription(
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
                <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dy={10} />
                    <YAxis yAxisId="left" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => formatDisplayValue(val, yAxisType)} />
                    <YAxis yAxisId="right" orientation="right" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => formatDisplayValue(val, yAxisType)} />
                    <Tooltip content={<CustomTooltip />} />
                    {/* Ensure dataKey matches what chart-discovery generates: yAxis -> value, zAxis -> value2 */}
                    <Bar yAxisId="left" dataKey="value" name={item.yAxis} fill={COLORS[0]} radius={[4, 4, 0, 0]} barSize={20} fillOpacity={0.8} onClick={(data) => handleClick(data)} style={cursorStyle} />
                    <Line yAxisId="right" type="monotone" dataKey="value2" name={item.zAxis} stroke={COLORS[2]} strokeWidth={2} dot={{ r: 3 }} onClick={(data) => handleClick(data)} style={cursorStyle} />
                </ComposedChart>
            </ResponsiveContainer>
        );
    }

    // 6. Scatter Chart
    if (item.type === 'Scatter Chart') {
        // Scatter usually has numeric X and Y.
        // We infer X type and Y type separately
        const xType = inferColumnType(item.xAxis);
        const y2Type = inferColumnType(item.yAxis);

        return renderChartWithDescription(
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
                <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis type="number" dataKey="x" name={item.xAxis} stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dy={10} tickFormatter={(val) => formatDisplayValue(val, xType)} />
                    <YAxis type="number" dataKey="y" name={item.yAxis} stroke={textColor} fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => formatDisplayValue(val, y2Type)} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ active, payload }: any) => {
                        if (active && payload && payload.length) {
                            return (
                                <div className="rounded-lg border bg-background/95 backdrop-blur-sm p-3 shadow-xl ring-1 ring-black/5 dark:ring-white/10">
                                    <p className="mb-1 text-xs font-semibold text-muted-foreground">{item.title}</p>
                                    <p className="text-xs">X: {formatDisplayValue(payload[0]?.value, xType)}</p>
                                    <p className="text-xs">Y: {formatDisplayValue(payload[1]?.value, y2Type)}</p>
                                </div>
                            );
                        }
                        return null;
                    }} />
                    <Scatter name={item.title} data={data} fill={COLORS[4]} />
                </ScatterChart>
            </ResponsiveContainer>
        );
    }

    // 7. Radar Chart
    if (item.type === 'Radar Chart') {
        return renderChartWithDescription(
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data.slice(0, 6)}>
                    <PolarGrid stroke={gridColor} />
                    <PolarAngleAxis dataKey="name" tick={{ fill: textColor, fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                    <Radar name={item.title} dataKey="value" stroke={COLORS[5]} fill={COLORS[5]} fillOpacity={0.4} onClick={(data) => handleClick(data)} style={cursorStyle} />
                    <Tooltip content={<CustomTooltip />} />
                </RadarChart>
            </ResponsiveContainer>
        );
    }

    // 8. Pie Chart
    if (item.type === 'Pie Chart') {
        return renderChartWithDescription(
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        nameKey="name" // Explicitly map name key
                        label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
                            const RADIAN = Math.PI / 180;
                            // Calculate label position
                            const radius = 25 + innerRadius + (outerRadius - innerRadius);
                            // Fallback for midAngle if undefined (though Recharts usually provides it)
                            const angle = typeof midAngle === 'number' ? -midAngle : 0;
                            const x = cx + radius * Math.cos(angle * RADIAN);
                            const y = cy + radius * Math.sin(angle * RADIAN);

                            return (
                                <text
                                    x={x}
                                    y={y}
                                    fill={isDark ? "white" : "black"}
                                    textAnchor={x > cx ? 'start' : 'end'}
                                    dominantBaseline="central"
                                    fontSize="10px"
                                >
                                    {name} ({((percent || 0) * 100).toFixed(0)}%)
                                </text>
                            );
                        }}
                    >
                        {data.map((_entry: any, index: number) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                                stroke="transparent"
                                style={cursorStyle}
                                onClick={() => handleClick(_entry)}
                            />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    {/* Legend Removed per user request */}
                </PieChart>
            </ResponsiveContainer>
        );
    }

    // 10. KPI Header Card
    if (item.type === 'KPI Header') {
        const { value, trend } = item.config || {};
        const isPositive = trend >= 0;

        // Infer from title if possible? or just use yAxisType if available
        // KPI doesn't always have yAxis set in config, but let's assume item.yAxis or title context.
        // Actually, KPI Header is usually derived from specific metric.
        // For now, let's look at the title.
        const titleType = inferColumnType(item.title);

        return (
            <div className="flex flex-col items-center justify-center h-full p-4 relative overflow-hidden group">
                {/* Background Glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${isPositive ? 'from-emerald-500/10 to-transparent' : 'from-rose-500/10 to-transparent'} opacity-50 group-hover:opacity-100 transition-opacity`} />

                <div className="relative z-10 text-center">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1">{item.title}</p>
                    <div className="text-3xl md:text-4xl font-extrabold tracking-tight">
                        {formatDisplayValue(value || 0, titleType)}
                    </div>
                    {typeof trend === 'number' && !isNaN(trend) && trend !== 0 && (
                        <div className={`flex items-center justify-center mt-2 text-xs font-bold ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {isPositive ? (
                                <span className="mr-1">▲</span>
                            ) : (
                                <span className="mr-1">▼</span>
                            )}
                            {Math.abs(trend).toFixed(1)}%
                            <span className="text-muted-foreground ml-1 font-normal text-[10px] opacity-70">vs prev</span>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return <div className="flex items-center justify-center h-full text-muted-foreground text-xs">Unknown Chart Type</div>;
}
