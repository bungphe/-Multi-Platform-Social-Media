
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generatePostContent = async (prompt: string): Promise<string> => {
  if (!API_KEY) return "AI features are disabled. Please configure your API key.";
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an expert social media manager. Write a captivating social media post based on the following prompt. The post should be engaging and ready to publish. Prompt: "${prompt}"`,
      config: {
        temperature: 0.7,
        topP: 0.95,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating post content:", error);
    return "Sorry, I couldn't generate content at the moment. Please try again.";
  }
};

export const generateHashtags = async (topic: string): Promise<string> => {
  if (!API_KEY) return "#disabled";
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a social media hashtag expert. Generate a list of 10-15 relevant and popular hashtags for a post about: "${topic}". Separate them with spaces.`,
      config: {
        temperature: 0.5,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating hashtags:", error);
    return "#error #generating #hashtags";
  }
};
