
import { HarmCategory, HarmBlockThreshold } from '@google/genai';

export { HarmCategory, HarmBlockThreshold };

export const HARM_CATEGORIES = [
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
];

export const HARM_THRESHOLDS = [
  HarmBlockThreshold.BLOCK_NONE,
  HarmBlockThreshold.BLOCK_ONLY_HIGH,
  HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
];

export type SafetySetting = {
  category: HarmCategory;
  threshold: HarmBlockThreshold;
};

export const GEMINI_MODELS = [
  // Deprecated models, added back per user request
  { family: 'Gemini', name: 'gemini-pro', status: 'Deprecated', description: 'The original Gemini Pro model for a wide variety of text and vision tasks. May not work as expected.' },
  { family: 'Gemini', name: 'gemini-1.5-pro', status: 'Deprecated', description: 'The next-generation model that builds upon Gemini Pro, with a 1M token context window. May not work as expected.' },
  { family: 'Gemini', name: 'gemini-1.5-flash', status: 'Deprecated', description: "A faster and lower-cost alternative to Gemini 1.5 Pro. May not work as expected." },
  
  // Existing stable models
  { family: 'Gemini', name: 'gemini-2.5-pro', status: 'Stable', description: 'Our most advanced reasoning model, capable of solving complex problems.' },
  { family: 'Gemini', name: 'gemini-2.5-flash', status: 'Stable', description: "Our thinking model that offers great, well-rounded capabilities. It's designed to offer a balance between price and performance." },
  { family: 'Gemini', name: 'gemini-embedding-001', status: 'Stable', description: 'Converts text data into vector representations for semantic search, classification, clustering, and similar tasks.' },
  
  // Existing active models
  { family: 'Gemini', name: 'gemini-2.0-flash', status: 'Active', description: 'Multimodal model with next-gen features and improved capabilities, including superior speed, built-in tool use, and a 1M token context window.' },
  { family: 'Gemini', name: 'gemini-2.0-flash-lite', status: 'Active', description: "Our fastest and most cost-efficient Flash model. It's an upgrade path for 1.5 Flash users who want better quality for the same price and speed." },
  { family: 'Gemini', name: 'gemini-2.0-flash-live-001', status: 'Active', description: 'Low-latency bidirectional voice and video interactions.' },
  
  // Existing preview models
  { family: 'Gemini', name: 'gemini-2.5-flash-lite-preview-06-17', status: 'Preview', description: 'Our most cost-efficient model supporting high throughput.' },
  { family: 'Gemini', name: 'gemini-2.5-flash-preview-native-audio-dialog', status: 'Preview', description: 'High quality, natural conversational audio outputs, with or without thinking.' },
  { family: 'Gemini', name: 'gemini-2.5-flash-preview-tts', status: 'Preview', description: 'Low latency, controllable, single- and multi-speaker text-to-speech audio generation.' },
  { family: 'Gemini', name: 'gemini-2.5-pro-preview-tts', status: 'Preview', description: 'Low latency, controllable, single- and multi-speaker text-to-speech audio generation.' },
  { family: 'Gemini', name: 'gemini-2.0-flash-preview-image-generation', status: 'Preview', description: 'Multimodal model that supports multimodal input and image output (conversational image generation and editing).' },
  { family: 'Gemini', name: 'gemini-live-2.5-flash-preview', status: 'Preview', description: 'Low-latency bidirectional voice and video interactions.' },
  
  // Experimental
  { family: 'Gemini', name: 'gemini-2.5-flash-exp-native-audio-thinking-dialog', status: 'Experimental', description: 'High quality, natural conversational audio outputs, with or without thinking.' },

];

export const IMAGEN_MODELS = [
  // Stable Models
  { family: 'Imagen', name: 'imagen-4.0-generate-001', status: 'Stable', description: 'A flagship model for high-quality, general image generation. It offers significant improvements in text rendering and detail.' },
  { family: 'Imagen', name: 'imagen-4.0-fast-generate-001', status: 'Stable', description: 'An optimized version of Imagen 4.0 for rapid image generation, ideal for prototyping and high-volume tasks.' },
  { family: 'Imagen', name: 'imagen-4.0-ultra-generate-001', status: 'Stable', description: 'Designed for the highest level of detail and prompt adherence. This model is recommended when your creative vision demands the highest quality.' },
  { family: 'Imagen', name: 'imagen-3.0-generate-002', status: 'Stable', description: 'A stable, high-quality image generation model.' },
  { family: 'Imagen', name: 'imagen-3.0-fast-generate-001', status: 'Stable', description: 'A fast image generation model for low-latency use cases.' },
  { family: 'Imagen', name: 'imagen-3.0-capability-001', status: 'Stable', description: 'A stable model with a specific capability, such as upscaling or inpainting. See documentation for details.' },
  // Preview/Experimental Models
  { family: 'Imagen', name: 'imagen-4.0-generate-preview-06-06', status: 'Preview', description: 'The most up-to-date preview of Imagen 4.0 for image generation.' },
  { family: 'Imagen', name: 'imagen-4.0-fast-generate-preview-06-06', status: 'Preview', description: 'The most up-to-date preview of the fast version of Imagen 4.0.' },
  { family: 'Imagen', name: 'imagen-4.0-ultra-generate-preview-06-06', status: 'Preview', description: 'The most up-to-date preview of the highest quality Imagen 4.0 model.' },
  // Deprecated Models
  { family: 'Imagen', name: 'imagen-2.0-generate', status: 'Deprecated', description: 'Legacy high quality image generation model. May not work as expected. Scheduled for removal.' },
  { family: 'Imagen', name: 'imagen-3.0-generate-001', status: 'Deprecated', description: 'An older version of Imagen 3.0. Scheduled for removal.' },
  { family: 'Imagen', name: 'imagegeneration@006', status: 'Deprecated', description: 'An older model. Scheduled for removal on September 24, 2025.' },
  { family: 'Imagen', name: 'imagegeneration@005', status: 'Deprecated', description: 'An older model. Scheduled for removal on September 24, 2025.' },
  { family: 'Imagen', name: 'imagegeneration@002', status: 'Deprecated', description: 'An older model. Scheduled for removal on September 24, 2025.' },
];

export interface ModelStatusFilters {
    preview: boolean;
    deprecated: boolean;
    experimental: boolean;
}

export interface Settings {
  apiKey: string;
  geminiModel: string;
  imagenModel: string;
  theme: 'light' | 'dark';
  modelStatusFilters: ModelStatusFilters;
  geminiSafetySettings: SafetySetting[];
  imagenSafetySettings: SafetySetting[];
}

export type AspectRatio = '1:1' | '4:3' | '3:4' | '16:9' | '9:16';
export const ASPECT_RATIOS: AspectRatio[] = ['1:1', '4:3', '3:4', '16:9', '9:16'];

export type NumberOfPanels = 1 | 2 | 3 | 4;
export const PANEL_OPTIONS: NumberOfPanels[] = [1, 2, 3, 4];

export type TextOption = 'auto' | 'speech' | 'caption' | 'title' | 'none';
export const TEXT_OPTIONS: { id: TextOption, label: string }[] = [
    { id: 'auto', label: 'Auto Text' },
    { id: 'speech', label: 'Speech Bubbles' },
    { id: 'caption', label: 'Bottom Caption' },
    { id: 'title', label: 'Title Text' },
    { id: 'none', label: 'No Text' },
];

export type NumberOfImages = 1 | 2 | 3 | 4;
export const IMAGE_COUNT_OPTIONS: NumberOfImages[] = [1, 2, 3, 4];

export interface GeneratedImage {
  id: string;
  base64: string;
  prompt: string;
  filename: string;
  aspectRatio: AspectRatio;
  createdAt: string;
  isDownloaded?: boolean;
}

export enum LogLevel {
  INFO = 'INFO',
  ERROR = 'ERROR',
  WARN = 'WARN',
  GEMINI = 'GEMINI',
  IMAGEN = 'IMAGEN',
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  title: string;
  details: string | object;
}

export type DialogType = 'settings' | 'console' | 'tos' | 'about' | 'cookie' | 'manual';

export interface GenerationSettings {
    prompt: string;
    overrideAspectRatio: AspectRatio | 'auto';
    numberOfPanels: NumberOfPanels;
    textOption: TextOption;
    numberOfImages: NumberOfImages;
    imageStyles: string[];
    genre: string;
}

export interface ImageAnalysisResponse {
    prompt: string;
    styles: string[];
    aspectRatio: number;
}

export interface ComicMakerSession {
    settings: Omit<Settings, 'apiKey'>;
    generationSettings: GenerationSettings;
}
