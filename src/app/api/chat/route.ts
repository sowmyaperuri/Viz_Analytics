import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';

export async function POST(req: Request) {
    const { query, dataset } = await req.json();

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
        return new Response(JSON.stringify({
            text: "Error: API Key is missing. Please add GOOGLE_GENERATIVE_AI_API_KEY to your environmental variables."
        }), { status: 500 });
    }

    const google = createGoogleGenerativeAI({
        apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });

    const prompt = `
    You are an Expert Financial Data Assistant. Analyze the provided dataset metadata and user query.
    
    DATA CONTEXT:
    Dataset Columns: ${dataset.columns.join(', ')}
    Sample Data (First 50 rows): ${JSON.stringify(dataset.sampleData)}
    Dataset Summary Statistics (ALL ROWS): ${JSON.stringify(dataset.summary)}
    Time-Series Data (Grouped by Year/Date): ${JSON.stringify(dataset.timeSeries)}
    Categorical Analysis (Grouped by Sector/Region): ${JSON.stringify(dataset.categoryAnalysis)}
    
    USER QUERY: "${query}"
    
    RESPONSE CATEGORIES YOU MUST HANDLE:
    1. DESCRIPTIVE/COMPARATIVE: Create charts (Bar, Pie, Line, Area, Metric, Scatter, Radar).
    2. DIAGNOSTIC: Explain "Why" based on trends in the sample data or general financial logic.
    3. PREDICTIVE: Forecast future values based on historical trends found in the Time-Series Data.
    4. WHAT-IF: Project impacts (e.g., "If revenue grows 10%...").
    5. EDUCATIONAL: Explain financial terms (ROE, EBITDA, etc.).
    6. ANOMALY: Detect unusual dips, spikes, or outliers across the entire dataset using the Summary and Time-Series data.
    7. SUMMARIZATION: Provide high-level executive summaries and key financial highlights.
    
    OUTPUT FORMAT (STRICT JSON):
    {
      "text": "Your professional analysis or answer.",
      "actionType": "CREATE_CHART" | "HIGHLIGHT" | "NONE",
      "chartProposal": {
         "id": "random_id",
         "type": "Bar Chart" | "Pie Chart" | "Line Chart" | "Area Chart" | "Metric" | "Scatter Chart" | "Radar Chart",
         "title": "Concise Chart Title",
         "xAxis": "column_name",
         "yAxis": "column_name",
         "description": "Short reasoning"
      }
    }

    Rules:
    - NO EMOJIS.
    - Be professional.
  `;

    try {
        const { text: aiResponse } = await generateText({
            model: google('gemini-2.5-flash'),
            prompt: prompt,
        });

        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { text: aiResponse, actionType: 'NONE' };

        return new Response(JSON.stringify(result), {
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error: any) {
        console.error("Chat AI Error:", error);
        return new Response(JSON.stringify({
            text: `AI Model Error: ${error.message || "Connection timed out"}.`,
            actionType: 'NONE'
        }), { status: 500 });
    }
}
