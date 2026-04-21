import { GoogleGenAI, Type } from "@google/genai";
import { WeatherData, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export async function getLiveWeatherData(): Promise<{ history: WeatherData[], forecast: WeatherData[] }> {
  const prompt = `
    Trouve la météo actuelle et les prévisions détaillées pour les 7 prochains jours pour la ville de Mampikony, Madagascar.
    Inclus également un résumé des précipitations des 14 derniers jours si possible (ou estime-les basé sur la saison actuelle).
    
    Retourne les données strictement au format JSON suivant:
    {
      "history": [{"date": "DD/MM/YYYY", "temp": number, "humidity": number, "rainProbability": number, "condition": "string"}],
      "forecast": [{"date": "DD/MM/YYYY", "temp": number, "humidity": number, "rainProbability": number, "condition": "string"}]
    }
    L'historique doit avoir 14 jours et les prévisions 7 jours.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            history: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  temp: { type: Type.NUMBER },
                  humidity: { type: Type.NUMBER },
                  rainProbability: { type: Type.NUMBER },
                  condition: { type: Type.STRING }
                },
                required: ["date", "temp", "humidity", "rainProbability", "condition"]
              }
            },
            forecast: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  temp: { type: Type.NUMBER },
                  humidity: { type: Type.NUMBER },
                  rainProbability: { type: Type.NUMBER },
                  condition: { type: Type.STRING }
                },
                required: ["date", "temp", "humidity", "rainProbability", "condition"]
              }
            }
          },
          required: ["history", "forecast"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error fetching live weather:", error);
    throw error;
  }
}

export async function analyzePlantingWindow(weatherHistory: WeatherData[], forecast: WeatherData[], lang: 'fr' | 'mg' = 'fr'): Promise<AnalysisResult> {
  const prompt = `
    En tant qu'expert agronome spécialisé dans la culture d'oignons à Mampikony, Madagascar, analyse les données météo suivantes pour déterminer la fenêtre de plantation idéale.
    L'oignon est très sensible à l'excès d'eau (pourriture). La fin de la saison des pluies à Mampikony est cruciale.
    
    Données historiques récentes: ${JSON.stringify(weatherHistory)}
    Prévisions: ${JSON.stringify(forecast)}
    
    IMPORTANT: Réponds UNIQUEMENT en langue ${lang === 'fr' ? 'française' : 'malgache (Fiteny malagasy)'}.
    
    Retourne une analyse détaillée en JSON avec le format suivant:
    {
      "plantingScore": "Nombre entre 0 et 100 indiquant si c'est le bon moment",
      "recommendation": "Une phrase courte d'avis",
      "details": "Explication agronomique détaillée",
      "risks": ["Liste des risques identifiés"],
      "suggestedDate": "La date idéale estimée (ex: '26 Mai' ou '26 Mey')"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plantingScore: { type: Type.NUMBER },
            recommendation: { type: Type.STRING },
            details: { type: Type.STRING },
            risks: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedDate: { type: Type.STRING }
          },
          required: ["plantingScore", "recommendation", "details", "risks", "suggestedDate"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as AnalysisResult;
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return {
      plantingScore: 0,
      recommendation: "Erreur d'analyse",
      details: "Impossible de générer une recommandation pour le moment.",
      risks: ["Problème technique"],
      suggestedDate: "-- --"
    };
  }
}
