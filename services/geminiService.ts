import { GoogleGenAI, Type } from "@google/genai";

// Helper to safely access process.env without crashing in browser if not polyfilled
const getEnvVar = (key: string) => {
  try {
    if (typeof process !== 'undefined' && process.env) {
      return process.env[key] || '';
    }
  } catch (e) {
    return '';
  }
  return '';
};

// Check both variable names to be safe
const apiKey = getEnvVar('API_KEY') || getEnvVar('GEMINI_API_KEY') || ''; 

// Initialize conditionally to prevent "Black Screen" crash on boot
let ai: GoogleGenAI | null = null;

try {
    if (apiKey) {
        ai = new GoogleGenAI({ apiKey });
    } else {
        console.warn("Nexus AI Protocol: API Key missing. Neural features disabled.");
    }
} catch (e) {
    console.error("Nexus AI Initialization Failure:", e);
}

export const generateRoadmapAI = async (topic: string, userLevel: string = "Intermediate") => {
  if (!ai) {
    console.error("AI Operation Aborted: Neural Link Offline (No API Key)");
    return null;
  }

  const prompt = `
    You are Nexus, an advanced AI Roadmap Architect from the year 2077.
    Your mission is to construct a legendary, high-performance learning protocol (roadmap) for: "${topic}".
    Target User Level: ${userLevel}.

    Directives:
    1. Title: Must be epic, futuristic, and inspiring (e.g., "Quantum React Mastery", "Neural Backend Architecture").
    2. Description: A high-energy, brief mission briefing (2 sentences max).
    3. Category: Choose the best fit from [Dev, Design, Science, Life, Other].
    4. Structure: Create 4 to 6 distinct Phases (Chapters).
    5. Depth: Each Phase must have 3-4 concrete, actionable Tasks.
    6. Granularity: CRITICAL - Each Task MUST have 2-4 specific Subtasks (steps) to achieve the task.

    Return strictly valid JSON matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING, enum: ['Dev', 'Design', 'Science', 'Life', 'Other'] },
            chapters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Phase title" },
                  tasks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: "Task name" },
                        subtasks: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING, description: "Actionable step" }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return null;
  }
};

export const askAiAssistant = async (query: string, context: string) => {
    if (!ai) return "Neural Link Offline. Check API Key.";
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `System: You are Nexus, a futuristic AI assistant. Context: ${context}. User Query: ${query}. 
            Response: Keep it brief (under 50 words), helpful, and styled like a cyberpunk interface.`,
        });
        return response.text;
    } catch (e) {
        return "Connection to Neural Net failed.";
    }
};

export const modifyNoteContent = async (content: string, instruction: string) => {
    if (!ai) return content;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `System: You are an advanced AI Editor.
            Task: Modify the content based on this instruction: "${instruction}".
            Directives: Return ONLY the modified text. Maintain Markdown formatting. Do not add conversational filler.
            
            Content:
            ${content}`,
        });
        return response.text || content;
    } catch (e) {
        console.error("AI Note Edit Failed", e);
        return content;
    }
};

export const generateNoteTags = async (content: string) => {
    if (!ai) return ["Offline"];
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze the following text and generate 3-5 short, relevant one-word tags (e.g., "React", "Ideas", "Journal").
            Text: ${content.substring(0, 500)}...
            Return ONLY a JSON array of strings.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });
        return JSON.parse(response.text || "[]");
    } catch (e) {
        return ["Manual_Tag"];
    }
};