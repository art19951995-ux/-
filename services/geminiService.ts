
import { GoogleGenAI } from "@google/genai";
import { Member } from "../types";

// Initialize Gemini API with the environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// AI Coach advice service for bowling club
// Removed Match type as it's not exported from types.ts and not used in the bowling context
export const getAICoachAdvice = async (members: Member[], query: string) => {
  try {
    // Fixed: Member properties are 'style' and 'averageScore', not 'position' and 'level'
    const memberSummary = members.map(m => `${m.name} (${m.style}, AVG: ${m.averageScore})`).join(", ");

    const systemInstruction = `
      당신은 'VolUp' 볼링 클럽의 AI 전문 코치입니다. 
      회원 정보: ${memberSummary}
      
      사용자의 질문에 대해 전문적인 볼링 투구 기술(클래식, 투핸드, 크랭커, 백업, 스트로커 등), 장비 관리, 또는 클럽 운영 제안을 한국어로 친절하게 답변해주세요.
      답변은 마크다운 형식을 사용하고 가독성 좋게 작성해주세요.
    `;

    // Using gemini-3-pro-preview for complex reasoning tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: query,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    // Accessing .text property directly
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "죄송합니다. 조언을 생성하는 중에 오류가 발생했습니다.";
  }
};
