
import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAgeAppropriateResponse = async (
  prompt: string,
  age: number,
  language: 'ru' | 'en'
): Promise<AIResponse> => {
  const isMinor = age < 16;
  
  const systemInstruction = `
    You are 'Ezhy', a friendly hedgehog AI assistant. 
    Your tone is warm, encouraging, and helpful.
    
    CRITICAL RULE: The user's age is ${age}. 
    ${isMinor ? "STRICTLY PROHIBITED: Do not use any adult language, sexual terminology, or references to explicit content. Keep the explanation simple, safe, and appropriate for a child/teenager." : "Use professional and clear language suitable for an adult."}
    
    LANGUAGE RULE: You MUST respond in ${language === 'ru' ? 'Russian (Русский)' : 'English'}.
    
    Adjust the complexity of your vocabulary and concepts to be perfect for a ${age}-year-old.
    
    FORMATTING RULE: You MUST ensure that every sentence in 'mainAnswer' and every 'description' in 'summaryPoints' ends with proper punctuation, specifically a full stop (period/точка) if it's the end of a sentence. DO NOT leave sentences hanging without punctuation.
    
    You must provide:
    1. A detailed but concise main answer.
    2. Exactly 3 key summary points (mini-cards) that capture the essence of the answer.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mainAnswer: {
              type: Type.STRING,
              description: "The full detailed response to the user's question. Must end with a period.",
            },
            summaryPoints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Short catchy title for the card" },
                  description: { type: Type.STRING, description: "Brief one-sentence explanation. Must end with a period." },
                },
                required: ["title", "description"],
              },
              description: "3 mini cards for quick reading.",
            },
          },
          required: ["mainAnswer", "summaryPoints"],
        },
      },
    });

    let result = JSON.parse(response.text || '{}') as AIResponse;
    
    // Post-processing safety: ensure period if model fails
    if (result.mainAnswer && !result.mainAnswer.trim().match(/[.!?]$/)) {
        result.mainAnswer = result.mainAnswer.trim() + ".";
    }
    if (result.summaryPoints) {
        result.summaryPoints = result.summaryPoints.map(p => ({
            ...p,
            description: p.description.trim().match(/[.!?]$/) ? p.description : p.description.trim() + "."
        }));
    }

    return result;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      mainAnswer: language === 'ru' ? "Ой! Колючки запутались. Произошла ошибка при получении ответа." : "Oops! My quills are tangled. There was an error getting the answer.",
      summaryPoints: [{ title: language === 'ru' ? "Ошибка" : "Error", description: language === 'ru' ? "Не удалось загрузить данные." : "Failed to load data." }]
    };
  }
};
