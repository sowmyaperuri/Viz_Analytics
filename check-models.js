const API_KEY = "AIzaSyDHNfU0-QoXtufKcO3I0zYD269gvYynt9g";

async function listModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        if (data.models) {
            const geminiModels = data.models
                .filter(m => m.name.includes('gemini'))
                .map(m => m.name);
            console.log("Found Gemini Models:");
            console.log(geminiModels.join("\n"));
        } else {
            console.log("No models found or error in response:", data);
        }
    } catch (error) {
        console.error("Error fetching models:", error);
    }
}

listModels();
