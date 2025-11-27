import { GoogleGenAI, Type } from "@google/genai";
import { AspectRatio, ImageSize, InteractiveLabel, EducationalSchema } from "../types";

// Helper to ensure we get a fresh instance, especially important if key changes
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a high-quality educational image using Nano Banana Pro (Gemini 3 Pro Image Preview).
 */
export const generateEducationalImage = async (
  topic: string,
  aspectRatio: AspectRatio,
  imageSize: ImageSize
): Promise<string> => {
  const ai = getAI();
  const prompt = `Create a highly detailed educational diagram of: ${topic}. 
  CRITICAL: The image MUST have clear, legible text labels pointing to the important parts of the subject. 
  The style should be clean, textbook-quality illustration suitable for students. 
  Make it colorful and engaging.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: imageSize,
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
};

/**
 * Analyzes an image to extract educational content from labels using Gemini 3 Pro.
 */
export const analyzeImageForLearning = async (base64Image: string): Promise<InteractiveLabel[]> => {
  const ai = getAI();
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // High reasoning model
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64
            }
          },
          {
            text: "Analyze this educational diagram. Identify all the text labels present in the image. For each label found, provide a simple definition suitable for a student and a fun fact. Return the result as a JSON object."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: EducationalSchema,
        thinkingConfig: { thinkingBudget: 2048 } // Allow some thinking for accurate OCR and definition generation
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const data = JSON.parse(text);
    return data.items || [];
  } catch (error) {
    console.error("Analysis Error:", error);
    return [];
  }
};

/**
 * Chat with Gemini. Uses Gemini 3 Pro for smarts, or Flash with Search if grounding is needed.
 */
export const sendChatMessage = async (
  message: string, 
  history: {role: string, parts: {text: string}[]}[],
  useSearch: boolean
) => {
  const ai = getAI();
  
  // Choose model based on feature
  const modelName = useSearch ? 'gemini-2.5-flash' : 'gemini-3-pro-preview';
  
  const tools = useSearch ? [{ googleSearch: {} }] : [];

  try {
    const chat = ai.chats.create({
      model: modelName,
      history: history.map(h => ({
        role: h.role,
        parts: h.parts
      })),
      config: {
        tools: tools,
      }
    });

    const result = await chat.sendMessage({ message });
    
    // Extract sources if search was used
    let sources: { uri: string; title: string }[] = [];
    if (useSearch) {
      const chunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        sources = chunks
          .filter((c: any) => c.web)
          .map((c: any) => ({ uri: c.web.uri, title: c.web.title }));
      }
    }

    return {
      text: result.text,
      sources
    };
  } catch (error) {
    console.error("Chat Error:", error);
    throw error;
  }
};

/**
 * General image analysis for uploaded photos.
 */
export const analyzeUploadedImage = async (file: File, prompt: string): Promise<string> => {
  const ai = getAI();
  
  const arrayBuffer = await file.arrayBuffer();
  const base64 = btoa(
    new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
  );

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64
            }
          },
          { text: prompt || "Describe this image in detail." }
        ]
      }
    });
    return response.text || "Could not analyze image.";
  } catch (error) {
    console.error("Upload Analysis Error:", error);
    throw error;
  }
};