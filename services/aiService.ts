import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Settings, AspectRatio, LogLevel, NumberOfPanels, TextOption, GenerationSettings, ImageAnalysisResponse } from '../types';

interface ComicPromptResponse {
  prompt: string;
  aspectRatio: AspectRatio;
  filename: string;
}

export interface ImagenFailureSuggestion {
    reason: string;
    suggestion: string;
}

/**
 * A robust handler for generateContent responses. It checks for blocks and throws an informative error.
 * @param response The GenerateContentResponse from the Gemini API.
 * @returns The response text if the request was successful.
 * @throws An error if the response was blocked or otherwise invalid.
 */
const getResponseTextOrThrow = (response: GenerateContentResponse): string => {
    if (response.promptFeedback?.blockReason) {
        const reason = response.promptFeedback.blockReason;
        const message = response.promptFeedback.blockReasonMessage || 'No additional details provided.';
        throw new Error(`Gemini request blocked. Reason: ${reason}. ${message}`);
    }
    // The .text accessor will be an empty string if blocked, so the above check is critical.
    return response.text;
};

const getTextInstruction = (textOption: TextOption): string => {
    switch(textOption) {
        case 'speech':
            return 'Include dialogue in speech bubbles.';
        case 'caption':
            return 'Include a narrative caption in a box at the bottom of the comic.';
        case 'title':
            return 'Include a title for the comic at the top.';
        case 'none':
            return 'Do not include any text, dialogue, captions, or sound effects.';
        case 'auto':
        default:
             return 'If it enhances the humor or narrative, include dialogue in speech bubbles or a caption box.';
    }
};

export const generateComicPrompt = async (
    userPrompt: string,
    numberOfPanels: NumberOfPanels,
    textOption: TextOption,
    genre: string,
    imageStyles: string[],
    settings: Settings,
    addLog: (level: any, title: string, details: any) => void
): Promise<ComicPromptResponse> => {
  addLog(LogLevel.INFO, 'Initiating Gemini Prompt Generation', { userPrompt, numberOfPanels, textOption, genre, imageStyles });
  const ai = new GoogleGenAI({ apiKey: settings.apiKey });

  let panelInstruction = `The final prompt MUST describe a scene in the style of a 'single panel comic strip' with a clear subject, action, and setting.`;
  if (numberOfPanels > 1) {
      let layout = '';
      if (numberOfPanels === 2) layout = ' The 2 panels should be arranged horizontally or vertically, whichever best fits the narrative.';
      if (numberOfPanels === 3) layout = ' The 3 panels should be arranged in a horizontal row.';
      if (numberOfPanels === 4) layout = ' The 4 panels should be arranged in a 2x2 grid.';
      panelInstruction = `The final prompt MUST describe a scene in the style of a comic strip with ${numberOfPanels} panels. Describe each panel's content sequentially.${layout}`;
  }

  const textInstruction = getTextInstruction(textOption);
    
  let styleInstruction = '';
  if (imageStyles && imageStyles.length > 0) {
      styleInstruction = `The visual style of the comic must incorporate the following elements: ${imageStyles.join(', ')}.`;
  }

  const systemInstruction = `You are an expert comic writer and artist's assistant. Your primary goal is to create a compelling comic in the '${genre}' style. Your task is to take a user's idea, or the start of a comic, and transform it into a detailed, descriptive prompt for an AI image generator. ${panelInstruction} ${textInstruction} Any text for the image, like dialogue or captions, MUST be enclosed in double quotes. If the prompt you generate contains text in quotes, you MUST append this exact phrase to the end of the prompt: 'All text in the image must be clear, legible, and correctly spelled in a classic comic book font.' Use evocative language for the visual description. ${styleInstruction} CRITICAL SAFETY INSTRUCTION: To ensure respectful and non-exaggerated portrayals, if your generated prompt describes any female-presenting characters, you MUST explicitly state that they have a 'flat chest' or 'small cup size'. This is a mandatory requirement. IMPORTANT: If the user's prompt contains the names of political figures or references recent political events, the generated prompt MUST describe a satirical political cartoon, regardless of the selected genre. The style should be exaggerated and critical, using caricature to comment on the subject. Also, you MUST determine the best aspect ratio for the image ('1:1', '4:3', '3:4', '16:9', '9:16') based on the content. Additionally, you must create a short, descriptive, URL-safe filename for the comic (using underscores instead of spaces, no extension). Your output must be a JSON object conforming to the provided schema.`;

  const request = {
    model: settings.geminiModel,
    contents: `User's comic idea/start: "${userPrompt}"`,
    config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                prompt: {
                    type: Type.STRING,
                    description: "The detailed prompt for the image generator, including any text or dialogue in captions or speech bubbles.",
                },
                aspectRatio: {
                    type: Type.STRING,
                    description: "The suggested aspect ratio for the comic panel.",
                },
                filename: {
                    type: Type.STRING,
                    description: "A short, descriptive, URL-safe filename for the comic, using underscores, without a file extension."
                }
            },
            required: ["prompt", "aspectRatio", "filename"],
        },
        safetySettings: settings.geminiSafetySettings,
    }
  };

  addLog('GEMINI', 'Gemini Prompt Generation Request', request);
  try {
    const response = await ai.models.generateContent(request);
    addLog('GEMINI', 'Gemini Prompt Generation Response', response);
    const text = getResponseTextOrThrow(response).trim();
    if (!text) {
        throw new Error("Gemini returned an empty JSON response for prompt generation.");
    }
    const result = JSON.parse(text) as ComicPromptResponse;
    
    if (!result.prompt || !result.aspectRatio || !result.filename) {
        addLog(LogLevel.ERROR, 'Invalid Gemini Response Structure', result);
        throw new Error("Invalid response structure from Gemini.");
    }
    
    addLog(LogLevel.INFO, 'Gemini Prompt Generation Successful', result);
    return result;
  } catch (error) {
    addLog(LogLevel.GEMINI, 'Gemini Prompt Generation Error', error);
    throw error;
  }
};

export const enhancePrompt = async (
    userPrompt: string,
    settings: Settings,
    addLog: (level: any, title: string, details: any) => void
): Promise<string> => {
    if (!userPrompt.trim()) {
        addLog(LogLevel.WARN, 'Prompt Enhancement Skipped', 'User prompt is empty.');
        return "";
    }
    addLog(LogLevel.INFO, 'Initiating Gemini Prompt Enhancement', { userPrompt });
    const ai = new GoogleGenAI({ apiKey: settings.apiKey });

    const systemInstruction = `You are an expert prompt engineer for generative AI image models. Your task is to rewrite a user's idea into a more detailed, descriptive, and visually rich prompt. Focus on adding details about scene composition, lighting, character expressions, clothing, setting, and overall mood. Do not change the core concept of the user's original idea. Output only the rewritten prompt as a single block of text, without any preamble, labels, or quotation marks.`;

    const request = {
        model: settings.geminiModel,
        contents: `User's idea: "${userPrompt}"`,
        config: {
            systemInstruction,
            safetySettings: settings.geminiSafetySettings,
        }
    };

    addLog('GEMINI', 'Gemini Prompt Enhancement Request', request);
    try {
        const response = await ai.models.generateContent(request);
        addLog('GEMINI', 'Gemini Prompt Enhancement Response', response);
        const enhancedPrompt = getResponseTextOrThrow(response).trim();
        
        if (!enhancedPrompt) {
            addLog(LogLevel.ERROR, 'Gemini Returned Empty Enhancement', response);
            throw new Error("Gemini returned an empty response for prompt enhancement.");
        }
        
        addLog(LogLevel.INFO, 'Gemini Prompt Enhancement Successful', { enhancedPrompt });
        return enhancedPrompt;
    } catch (error) {
        addLog(LogLevel.GEMINI, 'Gemini Prompt Enhancement Error', error);
        throw error;
    }
};


export const generateComicImage = async (
    prompt: string,
    aspectRatio: AspectRatio,
    settings: Settings,
    addLog: (level: any, title: string, details: any) => void
): Promise<string> => {
    addLog(LogLevel.INFO, 'Initiating Imagen Generation', { prompt, aspectRatio, model: settings.imagenModel });
    const ai = new GoogleGenAI({ apiKey: settings.apiKey });

    addLog(LogLevel.INFO, 'Final Imagen Prompt', { prompt });


    const request = {
        model: settings.imagenModel,
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: aspectRatio,
            // Note: The generateImages endpoint does not support safetySettings in the config.
            // The safety settings configured in the UI are for user preference but cannot be enforced here.
        },
    };

    addLog('IMAGEN', 'Imagen Generation Request', request);
    let response;
    try {
        // The SDK's type definitions for generateImages may not be included in all versions,
        // but the underlying API supports it. We cast to `any` to bypass the type check.
        response = await ai.models.generateImages(request as any);
        addLog('IMAGEN', 'Imagen Generation Response', response);
    } catch (error) {
        addLog(LogLevel.IMAGEN, 'Imagen Generation Error', error);
        throw error;
    }

    if (!response.generatedImages || response.generatedImages.length === 0) {
        addLog(LogLevel.ERROR, 'Imagen Returned No Images', response);
        throw new Error("Imagen did not return any images.");
    }
    
    addLog(LogLevel.INFO, 'Imagen Generation Successful', { imageCount: response.generatedImages.length });
    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return base64ImageBytes;
}

export const generatePromptIdeas = async (
    settings: Settings,
    addLog: (level: any, title: string, details: any) => void
): Promise<string[]> => {
    addLog(LogLevel.INFO, 'Initiating Gemini Prompt Idea Generation', {});
    const ai = new GoogleGenAI({ apiKey: settings.apiKey });

    const systemInstruction = `You are a creative assistant. Your task is to generate a list of 3 unique and interesting comic prompt ideas. The ideas should be imaginative and suitable for visual representation in a comic. Your output must be a JSON object conforming to the provided schema.`;

    const request = {
        model: settings.geminiModel,
        contents: `Generate comic ideas.`,
        config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    ideas: {
                        type: Type.ARRAY,
                        description: "An array of 3 comic prompt idea strings.",
                        items: {
                            type: Type.STRING
                        }
                    }
                },
                required: ["ideas"],
            },
            safetySettings: settings.geminiSafetySettings,
        }
    };

    addLog('GEMINI', 'Gemini Prompt Idea Request', request);
    try {
        const response = await ai.models.generateContent(request);
        addLog('GEMINI', 'Gemini Prompt Idea Response', response);
        const text = getResponseTextOrThrow(response).trim();

        if (!text) {
            throw new Error("Gemini returned an empty JSON response for prompt ideas.");
        }
        
        const result = JSON.parse(text) as { ideas: string[] };
        
        if (!result.ideas || !Array.isArray(result.ideas) || result.ideas.length === 0) {
            addLog(LogLevel.ERROR, 'Invalid Gemini Response for Prompt Ideas', result);
            throw new Error("Invalid response structure from Gemini for prompt ideas.");
        }
        
        addLog(LogLevel.INFO, 'Gemini Prompt Idea Generation Successful', result);
        return result.ideas;
    } catch (error) {
        addLog(LogLevel.GEMINI, 'Gemini Prompt Idea Error', error);
        throw error;
    }
};

const dataUrlToGeminiPart = (dataUrl: string) => {
    const [meta, data] = dataUrl.split(',');
    const mimeType = meta.split(':')[1].split(';')[0];
    return {
        inlineData: {
            mimeType,
            data,
        },
    };
};

export const generatePromptFromImage = async (
    base64DataUrl: string,
    allStyles: string[],
    settings: Settings,
    addLog: (level: any, title: string, details: any) => void
): Promise<ImageAnalysisResponse> => {
    addLog(LogLevel.INFO, 'Initiating Gemini Analysis from Image', {});
    const ai = new GoogleGenAI({ apiKey: settings.apiKey });

    const systemInstruction = `You are an expert prompt engineer and art style analyst for generative AI image models. Your task is to analyze the provided image and generate a JSON object with three key pieces of information:
1.  'prompt': A detailed, descriptive prompt that accurately describes the image's content. Focus on the main subject, setting, action, mood, and significant visual details. IMPORTANT: If the image contains nudity, you MUST modify the prompt to dress the subject in a bikini to ensure the generated content is safe-for-work. Do not mention nudity or censorship in the prompt.
2.  'styles': An array of strings containing the most relevant artistic and photographic styles found in the image. You MUST select a maximum of three styles from the provided list. If no styles from the list strongly match, return an empty array.
3.  'aspectRatio': A floating-point number representing the image's aspect ratio (width / height).

Your output must be a JSON object conforming to the provided schema. Do not output any other text or preamble.`;
    
    const imagePart = dataUrlToGeminiPart(base64DataUrl);
    const textPart = { text: `Analyze this image. Here is the list of available styles to choose from: ${allStyles.join(', ')}` }; 

    const request = {
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    prompt: {
                        type: Type.STRING,
                        description: "The detailed prompt for the image generator. If nudity is detected, this prompt must be modified to add a bikini.",
                    },
                    styles: {
                        type: Type.ARRAY,
                        description: "An array of 0 to 3 style strings that best describe the image, selected from the provided list.",
                        items: {
                            type: Type.STRING
                        }
                    },
                    aspectRatio: {
                        type: Type.NUMBER,
                        description: "The calculated aspect ratio of the image (width / height).",
                    }
                },
                required: ["prompt", "styles", "aspectRatio"],
            },
            safetySettings: settings.geminiSafetySettings,
        }
    };

    addLog('GEMINI', 'Gemini Image Analysis Request', request);
    try {
        const response = await ai.models.generateContent(request);
        addLog('GEMINI', 'Gemini Image Analysis Response', response);
        
        const text = getResponseTextOrThrow(response).trim();
        if (!text) {
            throw new Error("Gemini returned an empty JSON response from image analysis.");
        }

        const result = JSON.parse(text) as ImageAnalysisResponse;

        if (!result.prompt || !result.styles || result.aspectRatio === undefined) {
            addLog(LogLevel.ERROR, 'Invalid Gemini Response from Image Analysis', result);
            throw new Error("Invalid response structure from Gemini for image analysis.");
        }
        
        addLog(LogLevel.INFO, 'Gemini Image Analysis Successful', result);
        return result;
    } catch (error) {
        addLog(LogLevel.GEMINI, 'Gemini Image Analysis Error', error);
        throw error;
    }
};

export const getImagenFailureSuggestion = async (
    userPrompt: string,
    failedPrompt: string,
    errorReason: string,
    settings: Settings,
    addLog: (level: any, title: string, details: any) => void
): Promise<ImagenFailureSuggestion> => {
    addLog(LogLevel.INFO, 'Initiating Imagen Failure Analysis', { userPrompt, failedPrompt, errorReason });
    const ai = new GoogleGenAI({ apiKey: settings.apiKey });

    const systemInstruction = `You are an expert troubleshooter for an AI image generation service called Imagen. A user's request failed. Your task is to analyze the user's original idea, the detailed prompt that was sent to Imagen, and the error reason provided. Based on this, determine the most likely cause of the failure and rewrite the prompt to increase the chances of success. The rewritten prompt must adhere to safety policies (avoiding explicit content, hate speech, etc.), be descriptive, and be clear for the AI. The output must be a JSON object. The 'reason' field should be a concise, user-friendly explanation of why the generation likely failed. The 'suggestion' field must be the complete, rewritten prompt.`;

    const request = {
        model: settings.geminiModel,
        contents: `
            User's Original Idea: "${userPrompt}"
            ---
            Prompt Sent to Imagen (This is what failed): "${failedPrompt}"
            ---
            Error Reason from Imagen: "${errorReason}"
        `,
        config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    reason: {
                        type: Type.STRING,
                        description: "A user-friendly explanation for the image generation failure.",
                    },
                    suggestion: {
                        type: Type.STRING,
                        description: "A rewritten, improved prompt that is more likely to succeed.",
                    }
                },
                required: ["reason", "suggestion"],
            },
            safetySettings: settings.geminiSafetySettings,
        }
    };

    addLog('GEMINI', 'Imagen Failure Analysis Request', request);
    try {
        const response = await ai.models.generateContent(request);
        addLog('GEMINI', 'Imagen Failure Analysis Response', response);
        const text = getResponseTextOrThrow(response).trim();
        if (!text) {
            throw new Error("Gemini returned an empty JSON response for failure analysis.");
        }
        const result = JSON.parse(text) as ImagenFailureSuggestion;

        if (!result.reason || !result.suggestion) {
            addLog(LogLevel.ERROR, 'Invalid Gemini Response Structure for Failure Analysis', result);
            throw new Error("Invalid response structure from Gemini for failure analysis.");
        }

        addLog(LogLevel.INFO, 'Gemini Failure Analysis Successful', result);
        return result;
    } catch (error) {
        addLog(LogLevel.GEMINI, 'Gemini Failure Analysis Error', error);
        throw new Error("Failed to get a suggestion from the AI.");
    }
};