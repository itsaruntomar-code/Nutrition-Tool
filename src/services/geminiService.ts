import { GoogleGenAI, Type } from "@google/genai";
import { FoodInput, NutritionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeFood(foods: FoodInput[]): Promise<NutritionResult[]> {
  const foodList = foods.map(f => `${f.name} (${f.quantity})`).join(", ");
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the nutritional content of the following food items: ${foodList}. 
    Provide estimated values for calories, protein, fat, carbohydrates, vitamins (A, B-complex, C, D, E, K), 
    essential amino acids, and other key nutrients (fiber, sugar, minerals like iron, calcium). 
    If exact data is unavailable, provide the best possible estimation based on standard nutritional databases.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            foodName: { type: Type.STRING },
            quantity: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            protein: { type: Type.NUMBER, description: "Protein in grams" },
            fat: { type: Type.NUMBER, description: "Fat in grams" },
            carbs: { type: Type.NUMBER, description: "Carbohydrates in grams" },
            vitamins: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.STRING }
                }
              }
            },
            aminoAcids: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.STRING }
                }
              }
            },
            additionalNutrients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.NUMBER },
                  unit: { type: Type.STRING }
                }
              }
            },
            summary: { type: Type.STRING, description: "A brief summary of the nutritional profile" }
          },
          required: ["foodName", "quantity", "calories", "protein", "fat", "carbs"]
        }
      }
    }
  });

  try {
    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Error parsing AI response:", error);
    throw new Error("Failed to analyze food nutrition. Please try again.");
  }
}
