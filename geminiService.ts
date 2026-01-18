
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiResponse } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeNewsContent(text: string): Promise<GeminiResponse> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following news text and determine if it is Real or Fake. 
    Act like a state-of-the-art BERT-based text classifier fine-tuned on news authenticity datasets.
    
    Text: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          label: {
            type: Type.STRING,
            description: "Must be exactly 'REAL' or 'FAKE'",
          },
          confidence: {
            type: Type.NUMBER,
            description: "Confidence score from 0 to 1",
          },
          explanation: {
            type: Type.STRING,
            description: "A short one-sentence explanation of why it's classified this way.",
          }
        },
        required: ["label", "confidence", "explanation"],
      }
    }
  });

  const resultStr = response.text.trim();
  try {
    return JSON.parse(resultStr) as GeminiResponse;
  } catch (e) {
    console.error("Failed to parse Gemini response:", resultStr);
    throw new Error("Invalid classification result");
  }
}
