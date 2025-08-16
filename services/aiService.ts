import { GoogleGenAI, Type, HarmCategory, HarmBlockThreshold, GenerateContentResponse } from "@google/genai";
import { Settings, AspectRatio, LogLevel, NumberOfPanels, TextOption } from '../types';

interface ComicPromptResponse {
  prompt: string;
  aspectRatio: AspectRatio;
  filename: string;
}

const safetySettings = [
    {
      category: HarmCategory.HARM_CATEGORY_HARASSMENT,
      threshold: HarmBlockThreshold.BLOCK_NONE,
    },
    {
      category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
      threshold: HarmBlockThreshold.BLOCK_NONE,
    },
    {
      category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
      threshold: HarmBlockThreshold.BLOCK_NONE,
    },
    {
      category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
      threshold: HarmBlockThreshold.BLOCK_NONE,
    },
];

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

  let textInstruction = '';
    switch(textOption) {
        case 'speech':
            textInstruction = 'Include dialogue in speech bubbles.';
            break;
        case 'caption':
            textInstruction = 'Include a narrative caption in a box at the bottom of the comic.';
            break;
        case 'title':
            textInstruction = 'Include a title for the comic at the top.';
            break;
        case 'none':
            textInstruction = 'Do not include any text, dialogue, captions, or sound effects.';
            break;
        case 'auto':
        default:
             textInstruction = 'If it enhances the humor or narrative, include dialogue in speech bubbles or a caption box.';
             break;
    }
    
  let styleInstruction = '';
  if (imageStyles && imageStyles.length > 0) {
      styleInstruction = `The visual style of the comic must incorporate the following elements: ${imageStyles.join(', ')}.`;
  }

  const systemInstruction = `You are an expert comic writer and artist's assistant. Your primary goal is to create a compelling comic in the '${genre}' style. Your task is to take a user's idea, or the start of a comic, and transform it into a detailed, descriptive prompt for an AI image generator. ${panelInstruction} ${textInstruction} Any text for the image, like dialogue or captions, MUST be enclosed in double quotes. If the prompt you generate contains text in quotes, you MUST append this exact phrase to the end of the prompt: 'All text in the image must be clear, legible, and correctly spelled in a classic comic book font.' Use evocative language for the visual description. ${styleInstruction} IMPORTANT: If the user's prompt contains the names of political figures or references recent political events, the generated prompt MUST describe a satirical political cartoon, regardless of the selected genre. The style should be exaggerated and critical, using caricature to comment on the subject. Also, you MUST determine the best aspect ratio for the image ('1:1', '4:3', '3:4', '16:9', '9:16') based on the content. Additionally, you must create a short, descriptive, URL-safe filename for the comic (using underscores instead of spaces, no extension). Your output must be a JSON object conforming to the provided schema.`;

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
        safetySettings,
    }
  };

  addLog('GEMINI', 'Gemini Prompt Generation Request', request);
  const response = await ai.models.generateContent(request);
  addLog('GEMINI', 'Gemini Prompt Generation Response', response);

  const text = response.text.trim();
  const result = JSON.parse(text) as ComicPromptResponse;
  
  if (!result.prompt || !result.aspectRatio || !result.filename) {
      addLog(LogLevel.ERROR, 'Invalid Gemini Response Structure', result);
      throw new Error("Invalid response structure from Gemini.");
  }
  
  addLog(LogLevel.INFO, 'Gemini Prompt Generation Successful', result);
  return result;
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
            safetySettings,
        }
    };

    addLog('GEMINI', 'Gemini Prompt Enhancement Request', request);
    const response: GenerateContentResponse = await ai.models.generateContent(request);
    addLog('GEMINI', 'Gemini Prompt Enhancement Response', response);

    const enhancedPrompt = response.text.trim();
    
    if (!enhancedPrompt) {
        addLog(LogLevel.ERROR, 'Gemini Returned Empty Enhancement', response);
        throw new Error("Gemini returned an empty response for prompt enhancement.");
    }
    
    addLog(LogLevel.INFO, 'Gemini Prompt Enhancement Successful', { enhancedPrompt });
    return enhancedPrompt;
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
        },
    };

    addLog('IMAGEN', 'Imagen Generation Request', request);
    // The SDK's type definitions for generateImages may not be included in all versions,
    // but the underlying API supports it. We cast to `any` to bypass the type check.
    const response = await ai.models.generateImages(request as any);
    addLog('IMAGEN', 'Imagen Generation Response', response);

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
            safetySettings,
        }
    };

    addLog('GEMINI', 'Gemini Prompt Idea Request', request);
    const response: GenerateContentResponse = await ai.models.generateContent(request);
    addLog('GEMINI', 'Gemini Prompt Idea Response', response);

    const text = response.text.trim();
    const result = JSON.parse(text) as { ideas: string[] };
    
    if (!result.ideas || !Array.isArray(result.ideas) || result.ideas.length === 0) {
        addLog(LogLevel.ERROR, 'Invalid Gemini Response for Prompt Ideas', result);
        throw new Error("Invalid response structure from Gemini for prompt ideas.");
    }
    
    addLog(LogLevel.INFO, 'Gemini Prompt Idea Generation Successful', result);
    return result.ideas;
};