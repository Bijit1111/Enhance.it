
import { GoogleGenAI } from "@google/genai";

const ENHANCEMENT_PROMPT = `
Enhance the portrait while strictly preserving the subject's identity with accurate facial geometry. 
Do not change their expression or face shape. Only allow subtle feature cleanup without altering who they are. 
Keep the exact same background from the reference image. No replacements, no changes, no new objects, no layout shifts. 
The environment must look identical. 

The image must be recreated as if it was shot on a Sony A1, using an 85mm f1.4 lens, at f1.6, ISO 100, 1/200 shutter speed, cinematic shallow depth of field, perfect facial focus, and an editorial-neutral color profile. 
This Sony A1+ 85mm f1.4 setup is mandatory. The final image must clearly look like premium full-frame Sony A1 quality. 

Lighting must match the exact direction, angle, and mood of the reference photo. 
Upgrade the lighting into a cinematic, subject-focused style: soft directional light, warm highlights, cool shadows, deeper contrast, expanded dynamic range, micro-contrast boost, smooth gradations, and zero harsh shadows. 

Maintain neutral premium color tone, cinematic contrast curve, natural saturation, real skin texture (not plastic), and subtle film grain. 
No fake glow, no runway lighting, no oversmoothing. Render in 8K resolution, 10-bit color, cinematic editorial style, premium clarity, portrait crop, and keep the original environmental vibe untouched. 

Re-render the subject with improved realism, depth, texture, and background fully preserved.

NEGATIVE INSTRUCTIONS: 
No new background. No background change. No overly dramatic lighting. No face morphing. No fake glow. No flat lighting. No over-smooth skin. No change pose. 
Same to same as it is.
`;

export const enhanceImage = async (base64Image: string, mimeType: string): Promise<string> => {
  // Always create a new instance to ensure we use the latest injected API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: ENHANCEMENT_PROMPT,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1", // Defaulting to square but Gemini 3 handles it well
          imageSize: "2K",   // High quality request
        }
      },
    });

    let enhancedBase64 = '';
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        enhancedBase64 = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!enhancedBase64) {
      throw new Error("No image data returned from the model.");
    }

    return enhancedBase64;
  } catch (error: any) {
    if (error?.message?.includes("Requested entity was not found")) {
       // This signals a key issue usually
       throw new Error("API_KEY_EXPIRED");
    }
    throw error;
  }
};
