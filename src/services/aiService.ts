import { GoogleGenAI, Type } from "@google/genai";
import { Play } from '../types';

export interface PlayAnalysisOutput {
  coachingNotes: string;
  readProgression: string[];
  strengths: string[];
  weaknesses: string[];
  reasoning: string;
}

/**
 * ELITE COACHING BRAIN
 * Leverages Gemini 3 Pro to analyze the spatial layout of a play
 * and provide professional-grade coaching insights.
 */
export const analyzePlayWithAI = async (play: Play): Promise<PlayAnalysisOutput> => {
  // Obtain API Key exclusively from process.env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Normalize play data for structured reasoning
  const playDataSummary = {
    name: play.name,
    hash: play.hashPosition,
    yardLine: play.yardLine,
    players: play.players.map(p => ({
      role: p.role,
      side: p.side,
      // Fix: Support both FieldPosition (v8.0) and logical x/y (v7.0) based on interface availability
      x: (p as any).position?.fieldX !== undefined ? (p as any).position.fieldX.toFixed(1) : (p as any).x?.toFixed(1),
      y: (p as any).position?.fieldY !== undefined ? (p as any).position.fieldY.toFixed(1) : (p as any).yOffset?.toFixed(1)
    })),
    routes: play.routes.map(r => ({
      player: play.players.find(p => p.id === r.playerId)?.role,
      points: r.points.map(pt => ({ 
        dx: pt.relX.toFixed(1), 
        dy: pt.relY.toFixed(1) 
      }))
    }))
  };

  const prompt = `
    You are a Pro-Bowl Offensive Coordinator. Analyze this play design:
    ${JSON.stringify(playDataSummary, null, 2)}

    TASK:
    1. Identify concept (Mesh, Smash, etc.).
    2. Audit geometry/spacing.
    3. Define a 3-step + checkdown read progression.
    4. Highlight strengths/weaknesses vs Cover 2, 3, and Man.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            coachingNotes: { type: Type.STRING },
            readProgression: { type: Type.ARRAY, items: { type: Type.STRING } },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasoning: { type: Type.STRING }
          },
          required: ["coachingNotes", "readProgression", "strengths", "weaknesses", "reasoning"]
        }
      },
    });

    // Directly access text property
    return JSON.parse(response.text || "{}") as PlayAnalysisOutput;
  } catch (error) {
    console.error("Coach Brain analysis failure:", error);
    return {
      coachingNotes: "Standard spacing principles apply. AI calculation timed out.",
      readProgression: ["Primary Read", "Secondary Window", "Checkdown"],
      strengths: ["Geometric leverage"],
      weaknesses: ["Strategic delay"],
      reasoning: "Analysis failed due to model connectivity."
    };
  }
};