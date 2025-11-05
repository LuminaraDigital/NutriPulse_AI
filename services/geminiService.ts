
import { GoogleGenAI, Type, Modality, Chat, Content } from "@google/genai";
import { BRAND_SYSTEM_INSTRUCTION } from '../constants';
import { Recipe, UserProfile, ChatMessage } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const recipeSchema = {
  type: Type.OBJECT,
  properties: {
    recipeName: { type: Type.STRING, description: "The name of the recipe." },
    description: { type: Type.STRING, description: "A short, enticing description of the dish." },
    ingredients: {
      type: Type.ARRAY,
      description: "A list of ingredients with quantities, units, and names.",
      items: {
        type: Type.OBJECT,
        properties: {
          quantity: { type: Type.STRING, description: "The numerical quantity, e.g., '1', '1/2', '2-3'." },
          unit: { type: Type.STRING, description: "The unit of measurement, e.g., 'cup', 'tbsp', 'cloves'. Can be empty if not applicable." },
          name: { type: Type.STRING, description: "The name of the ingredient, e.g., 'all-purpose flour'." },
        },
        required: ["quantity", "unit", "name"],
      },
    },
    instructions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Break down the cooking process into simple steps. Each step must be a single, short, and direct command, written in an imperative mood. For example: 'Preheat oven to 375°F.' or 'Chop the onions finely.' Avoid long paragraphs or combining multiple distinct actions into one step."
    },
    nutrition: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.STRING, description: "Estimated calories, e.g., '450 kcal'" },
        protein: { type: Type.STRING, description: "Estimated protein, e.g., '30g'" },
        carbs: { type: Type.STRING, description: "Estimated carbohydrates, e.g., '40g'" },
        fat: { type: Type.STRING, description: "Estimated fat, e.g., '15g'" },
      },
      required: ["calories", "protein", "carbs", "fat"],
    },
  },
  required: ["recipeName", "description", "ingredients", "instructions", "nutrition"],
};


export const getHealthyRecipe = async (preferences: string, profile: UserProfile): Promise<Recipe> => {
  const systemInstruction = `${BRAND_SYSTEM_INSTRUCTION} You are acting as a creative and knowledgeable chef specializing in healthy, delicious meals.`;

  const userPrompt = `My primary health goal is "${profile.goal}" and my preference is for "${profile.productPreference}". Please generate a single, complete recipe based on the following request: "${preferences}".`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
      },
    });

    const jsonText = response.text.trim();
    const recipeData = JSON.parse(jsonText);
    return recipeData as Recipe;

  } catch (error) {
    console.error("Error generating recipe from Gemini API:", error);
    throw new Error("Failed to generate a recipe. The model may have returned an invalid format.");
  }
};

export const generateRecipeImage = async (recipeName: string, description: string): Promise<string> => {
  try {
    const prompt = `Professional food photography of "${recipeName}". Centered, close-up shot focusing entirely on the food. ${description}. The image should be vibrant, appetizing, and well-lit, on a clean, simple background. Crucially, the image must not contain any text, words, letters, or watermarks.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }
    throw new Error("No image data found in response.");

  } catch (error) {
    console.error("Error generating recipe image:", error);
    throw new Error("Failed to generate an image for the recipe.");
  }
};

// FIX: Add and export the `editImage` function to be used by the ImageEditor component.
export const editImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }
    throw new Error("No image data found in response from image edit.");
  } catch (error) {
    console.error("Error editing image:", error);
    throw new Error("Failed to edit the image.");
  }
};

export const createChat = (profile: UserProfile, history?: ChatMessage[]): Chat => {
  const dynamicSystemInstruction = `${BRAND_SYSTEM_INSTRUCTION}
Your user's name is ${profile.name}, and their primary goal is "${profile.goal}".
Tailor your advice to be encouraging and relevant to their goal, but remember not to give medical advice.
Keep your responses concise and conversational.`;

  // The 'history' parameter is crucial for maintaining conversation context.
  // By initializing the chat with past messages, the Gemini API is aware of the
  // full conversation history and can provide contextually relevant follow-up answers.
  const formattedHistory: Content[] = history
    ? history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      }))
    : [];

  const chat = ai.chats.create({
    model: 'gemini-flash-lite-latest',
    history: formattedHistory,
    config: {
      systemInstruction: dynamicSystemInstruction,
    },
  });

  return chat;
};
