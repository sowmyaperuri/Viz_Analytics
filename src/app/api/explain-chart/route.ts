import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';

export async function POST(req: Request) {
    const { chartTitle, chartType, xAxis, yAxis, data, value, withFuture, userLevel = 'beginner' } = await req.json();

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
        return new Response(JSON.stringify({
            error: "API Key is missing. Falling back to local analysis."
        }), { status: 503 }); // 503 Service Unavailable is more appropriate for missing config
    }

    const google = createGoogleGenerativeAI({
        apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });

    const isKPI = chartType === 'KPI Header' || chartType === 'Metric';
    const isExpert = userLevel === 'expert';
    const isIntermediate = userLevel === 'medium';

    const prompt = `
    You are a ${isExpert ? 'Senior Quantitative Data Scientist and Financial Strategist' : isIntermediate ? 'Senior Business Intelligence Analyst' : 'Data Analyst'}. Analyze this chart data and provide a structured JSON response tailored for a ${userLevel} user.
    
    Chart: ${chartTitle} (${chartType})
    ${xAxis ? `X-Axis: ${xAxis}` : ''}
    Y-Axis: ${yAxis}
    ${isKPI ? `Current Calculated Value: ${value}` : ''}
    
    Data Context:
    ${isKPI ? `This is a high-level summary metric representing the total or latest value.` : `Data (first 15 rows): ${JSON.stringify(data.slice(0, 15), null, 2)}`}
    
    Response Format (Strict JSON):
    {
        "summary": "${isExpert ? 'Precise mathematical/distributional description of the metric and timeline.' : 'A brief, natural sentence explaining what this metric represents.'}",
        "insight": "${isExpert ? 'Deep quantitative analysis evaluating variance, risk factors, and underlying drivers.' : 'A professional analysis of why this number is significant and key growth trends.'}",
        ${isExpert ? `"cagr": "Estimated or calculated CAGR (e.g. '+12.4% CAGR') if chronological, otherwise null",
        "volatility": "Summary of variance/spread (e.g. 'High volatility with ±15% cyclical swings')",
        "anomalies": "Specific outlier observations or abnormal deviations, or null if uniform",` : ''}
        ${withFuture || isExpert ? `"prediction": "Data-driven projection or strategic forecasting guidance."` : ''}
    }

    Rules:
    - DO NOT USE ANY EMOJIS.
    - If it's a KPI (Single Value), do not talk about 'trends' or 'slopes'. Talk about the magnitude and status.
    - Be concise and professional.
    ${isExpert ? '- Emphasize quantitative rigor, statistical significance, and variance metrics.' : '- Focus on intuitive business momentum and high-level summaries.'}
    - If the data is empty and value is missing, use 'Data currently loading...' for all fields.
    `;

    try {
        const { text } = await generateText({
            model: google('gemini-2.5-flash'),
            prompt: prompt,
        });

        let result;
        try {
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            result = JSON.parse(jsonMatch ? jsonMatch[0] : text);
        } catch (e) {
            result = { summary: "Standard data visualization.", insight: text.trim() };
        }

        return new Response(JSON.stringify(result), { status: 200 });
    } catch (error: any) {
        console.error("Explanation Error Detail:", error);
        return new Response(JSON.stringify({
            summary: "Analysis currently unavailable.",
            insight: `AI Service Error: ${error.message || "Model connection failed"}.`
        }), { status: 500 });
    }
}
