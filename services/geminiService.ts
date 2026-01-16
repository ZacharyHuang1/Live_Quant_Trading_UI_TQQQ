import { GoogleGenAI } from "@google/genai";
import { AlphaState } from "../types";

export const generateAlphaReport = async (data: AlphaState, apiKey: string): Promise<string> => {
  if (!apiKey) {
    return "Error: API Key is missing. Please configure it in the Settings tab.";
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemContext = `
    You are "Project Alpha AI", a top-tier quantitative trading assistant specializing in leveraged ETFs (TQQQ).
    
    Current Market State:
    - VIX: ${data.currentVix.toFixed(2)}
    - Factors: Momentum ${data.factors.momentum.toFixed(0)}, Volatility ${data.factors.volatility.toFixed(0)}, RSI ${data.factors.rsi.toFixed(0)}
    - Performance: Total Return ${(data.curveMetrics.totalReturn * 100).toFixed(2)}%, Sharpe ${data.curveMetrics.sharpeAnnualized.toFixed(2)}
    
    Analyze the situation concisely. Focus on risk management (VIX > 35 is critical).
  `;

  const prompt = `Generate a concise, actionable Alpha Briefing. Markdown format.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { role: 'user', parts: [{ text: systemContext + "\n" + prompt }] }
      ],
      config: { thinkingConfig: { thinkingBudget: 0 } }
    });

    return response.text || "No analysis generated.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return `Analysis Failed: ${error.message || "Unknown error"}`;
  }
};

export const chatWithAlpha = async (history: {role: string, text: string}[], message: string, data: AlphaState, apiKey: string) => {
    if (!apiKey) throw new Error("API Key missing");

    const ai = new GoogleGenAI({ apiKey });
    
    // Inject context into system instruction or first message
    const systemInstruction = `You are Project Alpha AI. You have access to real-time TQQQ metrics: VIX ${data.currentVix.toFixed(2)}, Sharpe ${data.curveMetrics.sharpeAnnualized.toFixed(2)}. Answer brief and professionally.`;

    const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: { systemInstruction }
    });
    
    // Replay history (simplified for this demo)
    // Note: In a real app, we'd maintain the chat session object properly
    
    const response = await chat.sendMessage({ message });
    return response.text;
};