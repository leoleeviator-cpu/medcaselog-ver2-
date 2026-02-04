import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const enhanceLearningPoint = async (
  diagnosis: string, 
  complaint: string, 
  draftPoint: string
): Promise<string> => {
  if (!draftPoint.trim()) return "";

  try {
    const prompt = `
      You are a senior Internal Medicine attending physician mentoring a student.
      
      Context:
      - Chief Complaint: ${complaint}
      - Diagnosis: ${diagnosis}
      - Student's Draft Note: "${draftPoint}"

      Task:
      Rewrite the student's learning point to be a high-yield "Clinical Pearl".
      Focus on:
      1. Pathophysiology or Mechanism of Disease.
      2. Evidence-based guidelines (e.g., AHA, IDSA) if relevant.
      3. Clinical reasoning (Why X and not Y?).
      
      Keep it professional, academic, and under 60 words.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("AI Enhancement failed:", error);
    return draftPoint; // Fallback to original
  }
};

export const generateDifferential = async (
  age: string,
  gender: string,
  complaint: string,
  hpi?: string // Optional context
): Promise<string> => {
  try {
    const prompt = `
      Patient: ${age} year old ${gender}.
      Chief Complaint: ${complaint}.
      ${hpi ? `History of Present Illness: ${hpi}` : ''}
      
      Task:
      List 3-4 top Differential Diagnoses for this clinical presentation.
      Format as a concise, comma-separated string (e.g., "Heart Failure, Pneumonia, PE").
      Do not add explanations or numbering, just the list.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Differential generation failed", error);
    return "";
  }
};

export const suggestTags = async (
  diagnosis: string,
  complaint: string,
  specialty: string
): Promise<string[]> => {
  try {
    const prompt = `
      Internal Medicine Case:
      Specialty: ${specialty}
      Complaint: ${complaint}
      Diagnosis: ${diagnosis}

      Suggest 3-5 short tags (e.g., "Hyponatremia", "Geriatrics", "Critical Care").
      Return ONLY a JSON array of strings.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text.trim();
    const tags = JSON.parse(text);
    if (Array.isArray(tags)) {
      return tags;
    }
    return [];
  } catch (error) {
    console.error("Tag suggestion failed", error);
    return [];
  }
}