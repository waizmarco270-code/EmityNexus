import { GoogleGenAI, Type } from "@google/genai";

// Using process.env.API_KEY as strictly required
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const generateRoadmapAI = async (topic: string, userLevel: string = "Intermediate") => {
  if (!apiKey) {
    console.warn("AI Service skipped: No API Key");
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
    if (!apiKey) return "AI Offline (No Key)";
    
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
    if (!apiKey) return content;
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
    if (!apiKey) return ["AI_Error"];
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