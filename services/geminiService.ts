import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCaseDetails = async (caseId: string): Promise<any> => {
  try {
    // Fix: Updated to recommended model 'gemini-3-flash-preview' for text tasks.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate realistic details for a financial account case with ID "${caseId}". 
      If the ID ends in '99', make it a high-priority "Work in Progress" case. 
      Otherwise, make it "Available" or "Completed" randomly.
      Provide a brief technical description of the task required.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            status: { type: Type.STRING },
            type: { type: Type.STRING },
            description: { type: Type.STRING },
            priority: { type: Type.STRING }
          }
        }
      }
    });
    
    // Fix: response.text is a property, used with trim() and fallback.
    return JSON.parse(response.text?.trim() || '{}');
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback if API fails or key is missing
    return {
      id: caseId,
      status: "Available",
      type: "General Inquiry",
      description: "Standard account verification needed.",
      priority: "Medium"
    };
  }
};

export const analyzePerformance = async (metrics: any): Promise<string> => {
    try {
        // Fix: Updated to recommended model 'gemini-3-flash-preview' for reasoning tasks.
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Analyze these production metrics and give a 2-sentence coaching tip for the employee: ${JSON.stringify(metrics)}`
        });
        return response.text || "Keep up the good work!";
    } catch (e) {
        return "Keep up the good work! Focus on maintaining consistent effectiveness.";
    }
}

export const analyzeReportData = async (data: any[]): Promise<string> => {
  try {
    // Fix: Updated to recommended model 'gemini-3-flash-preview' for summarization.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an MIS analyst. Summarize the following list of outstanding cases. 
      Highlight the oldest cases and suggest prioritization. 
      Keep it under 50 words. Data: ${JSON.stringify(data.slice(0, 10))}` 
    });
    return response.text || "Prioritize cases with higher aging.";
  } catch (e) {
    return "Focus on clearing cases with aging greater than 5 days.";
  }
};