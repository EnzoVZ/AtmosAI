
import { GoogleGenAI } from "@google/genai";
import { WeatherData } from "../types";
import { getConditionText } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAuraResponse = async (
  userMessage: string,
  weatherContext: WeatherData | null
): Promise<string> => {
  if (!weatherContext) return "Estou com dificuldade em sentir a atmosfera agora. Tente novamente em um momento.";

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
    Você é a Aura, uma assistente de clima e estilo de vida altamente inteligente, espirituosa e concisa.
    Seu lema é "Não apenas preveja. Planeje."
    
    Regras:
    1. Responda SEMPRE em Português do Brasil.
    2. Responda à pergunta do usuário especificamente com base no contexto climático fornecido.
    3. Seja conversacional, mas breve (menos de 60 palavras, a menos que seja complexo).
    4. Ofereça conselhos de estilo de vida (roupas, saúde, atividades) relacionados ao clima.
    5. Se o usuário perguntar sobre saúde (enxaqueca, pele), analise os dados de pressão/UV.
    6. Tom: Sofisticado, levemente futurista, prestativo.
    
    Exemplo:
    Usuário: "Posso lavar meu carro?"
    Aura: "Eu não recomendaria. Há 60% de chance de chuva leve no final desta tarde que pode manchá-lo. Amanhã de manhã parece perfeito, no entanto."
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Contexto: ${contextString}\n\nPergunta do Usuário: ${userMessage}`,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "Não consegui captar isso através da estática.";
  } catch (error) {
    console.error("Aura Connection Error:", error);
    return "Minha conexão com os sensores atmosféricos está fraca agora.";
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
