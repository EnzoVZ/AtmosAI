
import { GoogleGenAI } from "@google/genai";
import { WeatherData } from "../types";
import { getConditionText } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Fast AI Response: Uses gemini-2.5-flash-lite for low-latency summaries
export const generateSmartSummary = async (weatherContext: WeatherData): Promise<string> => {
  const condition = getConditionText(weatherContext.current.conditionCode);
  const temp = weatherContext.current.temperature;
  const precip = weatherContext.minutely.slice(0,4).reduce((acc, curr) => acc + curr.precipitation, 0);
  
  const prompt = `
    Contexto: ${weatherContext.location}, ${condition}, ${temp}°C. Chuva próx hora: ${precip.toFixed(1)}mm.
    Tarefa: Escreva um resumo espirituoso e ULTRA curto (max 8 palavras) para um app de clima. 
    Exemplos: "Chuva para logo. Aproveite." ou "Sol rachando. Use filtro."
    Idioma: Português Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    });
    return response.text?.trim() || "Analisando atmosfera...";
  } catch (error) {
    console.error("Smart Summary Error:", error);
    return "Dados indisponíveis.";
  }
};

// Advanced AI Chatbot: Uses gemini-3-pro-preview with Thinking Mode and Google Search
export const generateAuraResponse = async (
  userMessage: string,
  weatherContext: WeatherData | null
): Promise<{ text: string; sources?: { title: string; uri: string }[] }> => {
  if (!weatherContext) return { text: "Estou com dificuldade em sentir a atmosfera agora. Tente novamente em um momento." };

  const condition = getConditionText(weatherContext.current.conditionCode);
  const temp = weatherContext.current.temperature;
  const uv = weatherContext.daily.uvIndex;
  
  const contextString = `
    Dados do Clima Local (${weatherContext.location}):
    Condição: ${condition}
    Temperatura: ${temp}°C
    Umidade: ${weatherContext.current.humidity}%
    Vento: ${weatherContext.current.windSpeed} km/h
    Pressão: ${weatherContext.current.pressure} hPa
    Índice UV: ${uv}
    É Dia: ${weatherContext.current.isDay ? 'Sim' : 'Não'}
  `;

  const systemInstruction = `
    Você é a Aura, uma assistente de clima e estilo de vida.
    Seu lema é "Não apenas preveja. Planeje."
    
    Regras:
    1. Responda SEMPRE em Português do Brasil.
    2. Responda à pergunta do usuário com base no contexto ou use a Busca do Google para eventos/notícias recentes.
    3. Seja conversacional e prestativa.
    4. Ofereça conselhos de estilo de vida (roupas, saúde, atividades).
    5. Se for uma pergunta complexa, pense profundamente antes de responder.
    
    Exemplo:
    Usuário: "Posso lavar meu carro?"
    Aura: "Eu não recomendaria. Há chance de chuva hoje à tarde."
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Contexto: ${contextString}\n\nPergunta do Usuário: ${userMessage}`,
      config: {
        systemInstruction: systemInstruction,
        thinkingConfig: { thinkingBudget: 32768 }, // Max thinking budget for complex queries
        tools: [{ googleSearch: {} }], // Search Grounding
      }
    });

    // Extract text
    const text = response.text || "Não consegui processar sua solicitação.";

    // Extract sources from Grounding
    const sources: { title: string; uri: string }[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({ title: chunk.web.title, uri: chunk.web.uri });
        }
      });
    }

    return { text, sources };
  } catch (error) {
    console.error("Aura Connection Error:", error);
    return { text: "Minha conexão com os sensores atmosféricos está fraca agora." };
  }
};

export const analyzeSkinTone = async (base64Image: string): Promise<number | null> => {
  try {
    // Remove data URL prefix if present
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: "Analyze the skin tone of the WRIST/ARM in this image to determine the Fitzpatrick Skin Type (scale 1-6). Focus on the inner wrist area. Return ONLY a single integer number (1, 2, 3, 4, 5, or 6). If the image contains a full face or is unclear, return 0."
          }
        ]
      }
    });

    const text = response.text?.trim();
    const type = parseInt(text || '0');
    
    return (type >= 1 && type <= 6) ? type : null;
  } catch (error) {
    console.error("Skin Analysis Error:", error);
    return null;
  }
};
