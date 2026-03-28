import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface StockData {
  symbol: string;
  price: number;
  high: number;
  low: number;
  close: number;
  prevHigh: number;
  prevLow: number;
  prevClose: number;
  cpr: {
    pivot: number;
    bc: number;
    tc: number;
    width: number;
    trend: 'narrow' | 'average' | 'wide';
  };
}

export interface Prediction {
  date: string;
  predictedPrice: number;
  confidence: number;
}

export async function analyzeStock(symbol: string) {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze the stock "${symbol}". 
  1. Find the most recent daily High, Low, and Close prices for the previous trading day.
  2. Calculate the Central Pivot Range (CPR) for today based on yesterday's data:
     - Pivot = (High + Low + Close) / 3
     - BC (Bottom Central) = (High + Low) / 2
     - TC (Top Central) = (Pivot - BC) + Pivot
  3. Provide a 30-day price prediction starting from today.
  4. Return the data in a structured JSON format.
  
  Return ONLY a JSON object with this structure:
  {
    "symbol": "string",
    "currentPrice": number,
    "high": number,
    "low": number,
    "close": number,
    "cpr": {
      "pivot": number,
      "bc": number,
      "tc": number,
      "width": number,
      "trend": "narrow" | "average" | "wide"
    },
    "analysis": "string (brief explanation of CPR and current trend)",
    "predictions": [
      { "date": "YYYY-MM-DD", "predictedPrice": number, "confidence": number }
    ]
  }`;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to analyze stock data.");
  }
}
