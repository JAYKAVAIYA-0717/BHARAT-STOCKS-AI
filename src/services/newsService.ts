import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  category: string;
  image: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  summary?: string;
}

const CATEGORY_NEWS: Record<string, string[]> = {
  "Stocks": [
    "Nifty 50 approaches psychological resistance at 22,500",
    "TCS reports stronger-than-expected Q4 earnings",
    "Reliance Industries expands green energy portfolio",
    "HDFC Bank shares surge on positive credit growth data"
  ],
  "IPOs": [
    "Upcoming Tech IPO to watch: New-age startup files for listing",
    "IPO Market Heat: 3 major companies set to debut next week",
    "Retail investors show record interest in recent manufacturing IPO",
    "SME IPO segment sees massive oversubscription"
  ],
  "Bonds": [
    "Indian Government Bond yields soften amid global rate cut hopes",
    "Corporate Bond market sees surge in high-rated issuances",
    "RBI announces new series of Sovereign Gold Bonds",
    "Green Bonds: India's push for sustainable financing gains momentum"
  ],
  "Commodities": [
    "Gold prices hit record high in domestic market",
    "Crude oil stabilizes as global supply concerns ease",
    "Silver outshines gold with 5% weekly gain",
    "Agricultural commodities see mixed trend amid monsoon forecasts"
  ]
};

const SOURCES = ["Economic Times", "MoneyControl", "Business Standard", "Mint", "Reuters India"];

export const generateNewsByCategory = (category: string): NewsItem[] => {
  const titles = CATEGORY_NEWS[category] || CATEGORY_NEWS["Stocks"];
  return titles.map((title, i) => {
    const id = Math.random().toString(36).substr(2, 9);
    return {
      id,
      title,
      source: SOURCES[Math.floor(Math.random() * SOURCES.length)],
      time: `${i + 1}h ago`,
      category,
      image: `https://picsum.photos/seed/${id}/400/250`,
      sentiment: title.toLowerCase().includes('surge') || title.toLowerCase().includes('high') || title.toLowerCase().includes('gain') ? 'positive' : 
                 title.toLowerCase().includes('drop') || title.toLowerCase().includes('fall') || title.toLowerCase().includes('soften') ? 'negative' : 'neutral'
    };
  });
};

export const getThoughtfulUpdate = async (category: string) => {
  try {
    const prompt = `Provide a "Thoughtful Update" for the Indian ${category} market today. 
    Include a brief analysis of current trends and what investors should watch for.
    Keep it professional and insightful (max 60 words).
    Format: {"update": "...", "sentiment": "Bullish/Bearish/Neutral"}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Thoughtful Update Error:", error);
    return { 
      update: `The ${category} segment is currently experiencing steady interest. Investors are advised to maintain a long-term perspective while monitoring global macro cues.`, 
      sentiment: "Neutral" 
    };
  }
};

export const getAIInsight = async (newsTitles: string[]) => {
  try {
    const prompt = `Based on these recent Indian market headlines: ${newsTitles.join(', ')}. 
    Provide a very concise (max 20 words) AI Market Pulse summary and a sentiment score (0-100). 
    Format: {"summary": "...", "score": 85}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Insight Error:", error);
    return { summary: "Market showing steady consolidation with positive bias in IT and Banking.", score: 72 };
  }
};
