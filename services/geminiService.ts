
import { GoogleGenAI, Type } from "@google/genai";
import { GEMINI_MODEL } from '../constants';

// FIX: Per coding guidelines, the API key is exclusively from `process.env.API_KEY` and is assumed to be present.
// The fallback API key and warning have been removed.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const summarizeArticleContent = async (title: string, content: string): Promise<string> => {
    // FIX: Removed check for process.env.API_KEY as it's assumed to be present per guidelines.
    try {
        const prompt = `Please provide a concise summary of the following article in 3-4 bullet points.
        Article Title: "${title}"
        Article Content: "${content}"`;

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error in summarizeArticleContent:", error);
        throw new Error("Failed to generate summary from AI.");
    }
};

export const analyzeFeedContent = async (feedXmlContent: string): Promise<{ category: string; industry:string; }> => {
    // FIX: Removed check for process.env.API_KEY as it's assumed to be present per guidelines.
    try {
        // Extract key info to keep the prompt concise
        const parser = new DOMParser();
        const xml = parser.parseFromString(feedXmlContent, "application/xml");
        const feedTitle = xml.querySelector("channel > title, feed > title")?.textContent || "";
        const feedDescription = xml.querySelector("channel > description, feed > subtitle")?.textContent || "";
        const itemTitles = Array.from(xml.querySelectorAll("item > title, entry > title")).slice(0, 5).map(el => el.textContent).join(", ");

        const prompt = `Analyze the following RSS feed data and suggest the most appropriate category and industry. 
        - The category should be a general classification like 'News', 'Blog', 'Magazine', 'Journal', or 'Podcast'.
        - The industry should be a specific field like 'Technology', 'Finance', 'Healthcare', 'Gaming', or 'Science'.
        
        Feed Title: "${feedTitle}"
        Feed Description: "${feedDescription}"
        Recent Article Titles: "${itemTitles}"

        Return only a single JSON object with "category" and "industry" keys.`;

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        category: { type: Type.STRING },
                        industry: { type: Type.STRING },
                    },
                    required: ["category", "industry"],
                }
            }
        });

        const jsonText = response.text.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error in analyzeFeedContent:", error);
        return { category: 'Uncategorized', industry: 'General' };
    }
};
