
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useSettings } from './contexts/SettingsContext';
import { useLog } from './contexts/LogContext';
import { generateComicPrompt, generateComicImage, generatePromptIdeas, enhancePrompt, generatePromptFromImage, getImagenFailureSuggestion } from './services/aiService';
import { DialogType, GeneratedImage, LogLevel, AspectRatio, ASPECT_RATIOS, NumberOfPanels, PANEL_OPTIONS, TextOption, TEXT_OPTIONS, NumberOfImages, IMAGE_COUNT_OPTIONS, GenerationSettings, ComicMakerSession } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import { useTooltip } from './contexts/TooltipContext';

import LogoIcon from './components/icons/LogoIcon';
import { SettingsIcon, ConsoleIcon, FileTextIcon, InfoIcon, CookieIcon, HelpIcon, ChevronDownIcon, SunIcon, MoonIcon, SaveIcon, UploadIcon, LightbulbIcon, SparklesIcon, DiceIcon, ChevronLeftIcon, ChevronRightIcon, RefreshIcon, ImageUploadIcon } from './components/icons/Icons';
import SettingsDialog from './components/SettingsDialog';
import ConsoleDialog from './components/ConsoleDialog';
import ContentDialogs from './components/ContentDialogs';
import AboutDialog from './components/AboutDialog';
import ImageCard from './components/ImageCard';
import Dialog from './components/Dialog';
import StyleDialog from './components/StyleDialog';
import TooltipWrapper from './components/TooltipWrapper';
import TooltipDisplay from './components/TooltipDisplay';
import { playBeep, playErrorBeep } from './utils/audio';
import ImageInfoDialog from './components/ImageInfoDialog';
import ImagenFailureDialog from './components/ImagenFailureDialog';

interface SaveSessionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  initialName: string;
}

const SaveSessionDialog: React.FC<SaveSessionDialogProps> = ({ isOpen, onClose, onSave, initialName }) => {
  const [name, setName] = useState(initialName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, initialName]);

  const handleSaveClick = () => {
    if (name.trim()) {
      onSave(name.trim());
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveClick();
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Save Session">
      <div className="space-y-4">
        <label htmlFor="sessionName" className="block text-sm font-medium text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
          Enter a name for your session file:
        </label>
        <input
          ref={inputRef}
          type="text"
          id="sessionName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full px-3 py-2 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-md focus:ring-2 focus:ring-katje-primary"
        />
      </div>
      <div className="mt-8 flex justify-end gap-4">
        <button
          onClick={onClose}
          type="button"
          className="px-4 py-2 font-medium text-katje-light-text-secondary dark:text-katje-dark-text-secondary bg-transparent rounded-md border border-katje-light-border dark:border-katje-dark-border hover:bg-black/5 dark:hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary"
        >
          Cancel
        </button>
        <button
          onClick={handleSaveClick}
          type="button"
          disabled={!name.trim()}
          className="px-6 py-2 font-semibold text-white bg-katje-primary rounded-md hover:bg-katje-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          Save Session
        </button>
      </div>
    </Dialog>
  );
};

const DEFAULT_GEN_SETTINGS: GenerationSettings = {
    prompt: '',
    overrideAspectRatio: 'auto',
    numberOfPanels: 1,
    textOption: 'auto',
    numberOfImages: 2,
    imageStyles: [],
    genre: 'Single-Panel Joke',
};


const App: React.FC = () => {
    const { settings, setSettings, toggleTheme } = useSettings();
    const { addLog } = useLog();
    const { activeTooltip } = useTooltip();
    
    const [activeDialog, setActiveDialog] = useState<DialogType | null>(null);
    const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [zoomedImage, setZoomedImage] = useState<GeneratedImage | null>(null);
    const [isSaveSessionDialogOpen, setIsSaveSessionDialogOpen] = useState(false);
    const [isStyleDialogOpen, setIsStyleDialogOpen] = useState(false);
    const [comicGenres, setComicGenres] = useState<string[]>([]);
    const [isFetchingIdeas, setIsFetchingIdeas] = useState(false);
    const [isEnhancing, setIsEnhancing] = useState(false);
    const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [promptIdeas, setPromptIdeas] = useState<string[]>([]);
    const [allStyles, setAllStyles] = useState<string[]>([]);
    const [imageInfo, setImageInfo] = useState<GeneratedImage | null>(null);
    const [imagenFailureInfo, setImagenFailureInfo] = useState<{ reason: string; suggestion: string; } | null>(null);


    // Persisted generation settings
    const [genSettings, setGenSettings] = useLocalStorage<GenerationSettings>('comic-maker-generation-settings', DEFAULT_GEN_SETTINGS);

    // Dropdown states
    const [isRatioDropdownOpen, setIsRatioDropdownOpen] = useState(false);
    const [isPanelDropdownOpen, setIsPanelDropdownOpen] = useState(false);
    const [isTextDropdownOpen, setIsTextDropdownOpen] = useState(false);
    const [isImageCountDropdownOpen, setIsImageCountDropdownOpen] = useState(false);
    const [isGenreDropdownOpen, setIsGenreDropdownOpen] = useState(false);


    // Refs
    const ratioDropdownRef = useRef<HTMLDivElement>(null);
    const panelDropdownRef = useRef<HTMLDivElement>(null);
    const textDropdownRef = useRef<HTMLDivElement>(null);
    const imageCountDropdownRef = useRef<HTMLDivElement>(null);
    const genreDropdownRef = useRef<HTMLDivElement>(null);
    const sessionFileInputRef = useRef<HTMLInputElement>(null);
    const imageFileInputRef = useRef<HTMLInputElement>(null);
    const dragCounter = useRef(0);


    const openDialog = (dialog: DialogType) => {
        addLog(LogLevel.INFO, `Opening Dialog`, { dialog });
        setActiveDialog(dialog);
    };
    
    const handleThemeToggle = () => {
        addLog(LogLevel.INFO, `Toggling theme`, { from: settings.theme, to: settings.theme === 'light' ? 'dark' : 'light' });
        toggleTheme();
    };

    useEffect(() => {
        const fetchAndStoreData = async () => {
            try {
                addLog(LogLevel.INFO, 'Fetching genres and styles', {});
                const [genresRes, stylesRes] = await Promise.all([
                    fetch('/genres.json'),
                    fetch('/styles.json')
                ]);

                if (!genresRes.ok) throw new Error('Failed to fetch genres');
                const genresData = await genresRes.json();
                setComicGenres(genresData.genres);
                addLog(LogLevel.INFO, 'Comic genres loaded', { count: genresData.genres.length });

                if (!stylesRes.ok) throw new Error('Failed to fetch styles');
                const stylesData = await stylesRes.json();
                const flattenedStyles = stylesData.categories.flatMap((cat: { name: string, styles: string[] }) => cat.styles);
                setAllStyles(flattenedStyles);
                addLog(LogLevel.INFO, 'Image styles loaded for randomizer', { count: flattenedStyles.length });

            } catch (err: any) {
                console.error(err);
                setError('Could not load app configuration.');
                addLog(LogLevel.ERROR, 'Failed to load app config', { error: err.message });
            }
        };
        fetchAndStoreData();
    }, [addLog]);


    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ratioDropdownRef.current && !ratioDropdownRef.current.contains(event.target as Node)) {
                setIsRatioDropdownOpen(false);
            }
            if (panelDropdownRef.current && !panelDropdownRef.current.contains(event.target as Node)) {
                setIsPanelDropdownOpen(false);
            }
             if (textDropdownRef.current && !textDropdownRef.current.contains(event.target as Node)) {
                setIsTextDropdownOpen(false);
            }
            if (imageCountDropdownRef.current && !imageCountDropdownRef.current.contains(event.target as Node)) {
                setIsImageCountDropdownOpen(false);
            }
            if (genreDropdownRef.current && !genreDropdownRef.current.contains(event.target as Node)) {
                setIsGenreDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleGenerate = async () => {
        if (isLoading) return;
        if (!settings.apiKey) {
            setError('API Key is not set. Please add it in the settings.');
            openDialog('settings');
            playErrorBeep();
            return;
        }
        if (!genSettings.prompt.trim()) {
            setError('Please enter a prompt for your comic.');
            playErrorBeep();
            return;
        }

        setIsLoading(true);
        setError(null);
        setImagenFailureInfo(null);
        setPromptIdeas([]);
        addLog(LogLevel.INFO, 'Generation Started', `User prompt: ${genSettings.prompt}`);

        try {
            const comicDetails = await generateComicPrompt(
                genSettings.prompt, 
                genSettings.numberOfPanels, 
                genSettings.textOption, 
                genSettings.genre,
                genSettings.imageStyles, 
                settings, 
                addLog
            );
            
            const finalPrompt = comicDetails.prompt;
            const finalAspectRatio = genSettings.overrideAspectRatio === 'auto' ? comicDetails.aspectRatio : genSettings.overrideAspectRatio;

            if (genSettings.overrideAspectRatio !== 'auto') {
                addLog(LogLevel.INFO, 'Aspect Ratio Overridden', `User selected: ${genSettings.overrideAspectRatio}, AI suggested: ${comicDetails.aspectRatio}`);
            }
            
            addLog(LogLevel.INFO, `Generating ${genSettings.numberOfImages} image(s) in parallel`, {});
            
            const imagePromises = Array.from({ length: genSettings.numberOfImages }, () => 
                generateComicImage(finalPrompt, finalAspectRatio, settings, addLog)
            );

            const imageResults = await Promise.allSettled(imagePromises);
            
            const successfulImages: GeneratedImage[] = [];
            const failedReasons: string[] = [];

            imageResults.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    const base64 = result.value;
                    const baseFilename = comicDetails.filename;
                    const finalFilename = genSettings.numberOfImages > 1
                        ? `${baseFilename}_${index + 1}`
                        : baseFilename;
                    
                    successfulImages.push({
                        id: `${Date.now()}-${index}`,
                        base64,
                        prompt: finalPrompt,
                        filename: finalFilename,
                        aspectRatio: finalAspectRatio,
                        createdAt: new Date().toISOString(),
                        isDownloaded: false,
                    });
                } else {
                    console.error(`Image generation failed for promise ${index}:`, result.reason);
                    const reasonMessage = result.reason instanceof Error ? result.reason.message : String(result.reason);
                    addLog(LogLevel.ERROR, `Image Generation Failed (Partial)`, { index, reason: reasonMessage });
                    failedReasons.push(reasonMessage);
                }
            });

            if (successfulImages.length > 0) {
                setGeneratedImages(prev => [...successfulImages, ...prev]);
                playBeep();
            }

            if (failedReasons.length > 0) {
                const errorMessage = `Failed to generate ${failedReasons.length} of ${genSettings.numberOfImages} image(s). Errors: ${failedReasons.join(', ')}`;
                
                if (successfulImages.length === 0) {
                    playErrorBeep();
                    addLog(LogLevel.WARN, 'All Image Generations Failed', { reasons: failedReasons });
                    try {
                        const suggestion = await getImagenFailureSuggestion(
                            genSettings.prompt,
                            finalPrompt,
                            failedReasons.join('; '),
                            settings,
                            addLog
                        );
                        setImagenFailureInfo(suggestion);
                    } catch (suggestionError: any) {
                        setError(errorMessage + " | Additionally, failed to get an improvement suggestion.");
                        addLog(LogLevel.ERROR, 'Failed to get failure suggestion', suggestionError);
                    }
                } else {
                    setError(errorMessage);
                }
            }

        } catch (e: any) {
            console.error(e);
            const errorMessage = e.message || 'An unknown error occurred during generation.';
            setError(errorMessage);
            addLog(LogLevel.ERROR, 'Generation Failed', e);
            playErrorBeep();
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.ctrlKey) {
            e.preventDefault();
            handleGenerate();
        }
    };

    const handleDeleteImage = useCallback((id: string) => {
        addLog(LogLevel.INFO, `Deleting image`, { id });
        setGeneratedImages(prev => prev.filter(img => img.id !== id));
    }, [addLog]);

    const handleDownloadImage = useCallback((id: string) => {
        const image = generatedImages.find(img => img.id === id);
        if (!image) return;

        const a = document.createElement('a');
        a.href = `data:image/png;base64,${image.base64}`;
        a.download = `${image.filename}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        addLog(LogLevel.INFO, `Image downloaded`, { id, filename: image.filename });

        setGeneratedImages(prev => prev.map(img =>
            img.id === id ? { ...img, isDownloaded: true } : img
        ));
    }, [generatedImages, addLog]);
    
    const handleNavigateZoom = useCallback((direction: 'prev' | 'next') => {
        if (!zoomedImage || generatedImages.length <= 1) return;

        const currentIndex = generatedImages.findIndex(img => img.id === zoomedImage.id);
        if (currentIndex === -1) return;

        let nextIndex;
        if (direction === 'next') {
            nextIndex = (currentIndex + 1) % generatedImages.length;
        } else { // 'prev'
            nextIndex = (currentIndex - 1 + generatedImages.length) % generatedImages.length;
        }
        setZoomedImage(generatedImages[nextIndex]);
    }, [zoomedImage, generatedImages]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!zoomedImage) return;

            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                handleNavigateZoom('prev');
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                handleNavigateZoom('next');
            } else if (e.key === 'Escape') {
                e.preventDefault();
                setZoomedImage(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [zoomedImage, handleNavigateZoom]);

    const executeSaveSession = (sessionName: string) => {
        // Sanitize filename to prevent issues
        const safeName = sessionName.replace(/[^a-z0-9_.-]/gi, '_').substring(0, 100);
        const filename = `${safeName || 'comic-maker-session'}.json`;
    
        const { apiKey, ...settingsToSave } = settings;
        const sessionData: ComicMakerSession = {
            settings: settingsToSave,
            generationSettings: genSettings,
        };
        const blob = new Blob([JSON.stringify(sessionData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        addLog(LogLevel.INFO, 'Session Saved', `User saved session to '${filename}'.`);
    };
    
    const openSaveSessionDialog = () => {
        addLog(LogLevel.INFO, 'Save Session Initiated', 'User clicked save session button.');
        setIsSaveSessionDialogOpen(true);
    };

    const handleLoadSessionClick = () => {
        sessionFileInputRef.current?.click();
    };

    const handleSessionFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result as string;
                const data: ComicMakerSession = JSON.parse(text);

                if (data.settings && data.generationSettings && typeof data.generationSettings.prompt === 'string') {
                    // Start with default generation settings to ensure all keys exist, then merge loaded data
                    const defaultGenSettings: GenerationSettings = { prompt: '', overrideAspectRatio: 'auto', numberOfPanels: 1, textOption: 'auto', numberOfImages: 1, imageStyles: [], genre: 'Single-Panel Joke' };
                    const loadedGenSettings = { ...defaultGenSettings, ...data.generationSettings };
                    
                    setSettings({ ...settings, ...data.settings, apiKey: settings.apiKey });
                    setGenSettings(loadedGenSettings);
                    addLog(LogLevel.INFO, 'Session Loaded', 'Successfully loaded session from file.');
                } else {
                    throw new Error('Invalid session file structure.');
                }
            } catch (err: any) {
                console.error('Failed to load session:', err);
                const errorMessage = `Failed to load session file. ${err.message}`;
                setError(errorMessage);
                addLog(LogLevel.ERROR, 'Session Load Failed', errorMessage);
                playErrorBeep();
            } finally {
                if (event.target) {
                    event.target.value = '';
                }
            }
        };
        reader.readAsText(file);
    };
    
    const handleInspireMe = async () => {
        if (isLoading || isFetchingIdeas || isEnhancing) return;
        setIsFetchingIdeas(true);
        setError(null);
        addLog(LogLevel.INFO, 'Fetching prompt ideas', {});
        try {
            const ideas = await generatePromptIdeas(settings, addLog);
            setPromptIdeas(ideas);
        } catch (e: any) {
            const errorMessage = e.message || 'Failed to get prompt ideas.';
            setError(errorMessage);
            addLog(LogLevel.ERROR, 'Failed to fetch prompt ideas', e);
            playErrorBeep();
        } finally {
            setIsFetchingIdeas(false);
        }
    };

    const handleEnhancePrompt = async () => {
        if (isLoading || isFetchingIdeas || isEnhancing || !genSettings.prompt.trim()) return;
        setIsEnhancing(true);
        setError(null);
        addLog(LogLevel.INFO, 'Enhancing prompt', { prompt: genSettings.prompt });
        try {
            const enhanced = await enhancePrompt(genSettings.prompt, settings, addLog);
            setGenSettings(p => ({...p, prompt: enhanced}));
        } catch (e: any) {
            const errorMessage = e.message || 'Failed to enhance prompt.';
            setError(errorMessage);
            addLog(LogLevel.ERROR, 'Failed to enhance prompt', e);
            playErrorBeep();
        } finally {
            setIsEnhancing(false);
        }
    };
    
    const handleRandomize = async () => {
        if (isLoading || isFetchingIdeas || isEnhancing) return;
        setIsFetchingIdeas(true); // use same loading state
        setError(null);
        setPromptIdeas([]); // clear ideas
        addLog(LogLevel.INFO, 'Randomizing settings', {});
        try {
            const ideas = await generatePromptIdeas(settings, addLog);
            const randomPrompt = ideas[Math.floor(Math.random() * ideas.length)];

            const randomGenre = comicGenres[Math.floor(Math.random() * comicGenres.length)];

            const shuffledStyles = allStyles.sort(() => 0.5 - Math.random());
            const styleCount = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
            const randomStyles = styleCount > 0 && shuffledStyles.length > 0 ? shuffledStyles.slice(0, styleCount) : [];

            const randomPanels = PANEL_OPTIONS[Math.floor(Math.random() * PANEL_OPTIONS.length)];

            const randomTextOption = TEXT_OPTIONS[Math.floor(Math.random() * TEXT_OPTIONS.length)].id;

            const randomImageCount = IMAGE_COUNT_OPTIONS[Math.floor(Math.random() * 2)]; // 1 or 2

            setGenSettings({
                prompt: randomPrompt,
                genre: randomGenre || 'Single-Panel Joke',
                imageStyles: randomStyles,
                numberOfPanels: randomPanels,
                textOption: randomTextOption,
                numberOfImages: randomImageCount,
                overrideAspectRatio: 'auto',
            });
            
            addLog(LogLevel.INFO, 'Randomization complete', { randomPrompt, randomGenre, randomStyles });

        } catch (e: any) {
            const errorMessage = e.message || 'Failed to randomize settings.';
            setError(errorMessage);
            addLog(LogLevel.ERROR, 'Randomization Failed', e);
            playErrorBeep();
        } finally {
            setIsFetchingIdeas(false);
        }
    };

    const handleDownloadPrompt = (prompt: string, filename: string) => {
        const blob = new Blob([prompt], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}_prompt.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        addLog(LogLevel.INFO, 'Prompt Downloaded', { filename });
    };

    const handleUsePrompt = (prompt: string) => {
        setGenSettings(prev => ({ ...prev, prompt }));
        setImageInfo(null);
        addLog(LogLevel.INFO, 'Prompt sent to input', { prompt });
    };

    const handleRerunImage = async (imageToRerun: GeneratedImage) => {
        if (isLoading || isFetchingIdeas || isEnhancing) return;
        if (!settings.apiKey) {
            setError('API Key is not set. Please add it in the settings.');
            openDialog('settings');
            playErrorBeep();
            return;
        }

        setImageInfo(null);
        setIsLoading(true);
        setError(null);
        setPromptIdeas([]);
        addLog(LogLevel.INFO, 'Rerunning Generation from existing prompt', { prompt: imageToRerun.prompt });

        try {
            const finalPrompt = imageToRerun.prompt;
            const finalAspectRatio = imageToRerun.aspectRatio;
            
            addLog(LogLevel.INFO, `Generating ${genSettings.numberOfImages} image(s) in parallel (Rerun)`, {});
            
            const imagePromises = Array.from({ length: genSettings.numberOfImages }, () => 
                generateComicImage(finalPrompt, finalAspectRatio, settings, addLog)
            );

            const imageResults = await Promise.allSettled(imagePromises);
            
            const successfulImages: GeneratedImage[] = [];
            const failedReasons: string[] = [];
            
            const baseFilename = imageToRerun.filename.replace(/_rerun(_\d+)?$/, '');

            imageResults.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    const base64 = result.value;
                    const finalFilename = genSettings.numberOfImages > 1
                        ? `${baseFilename}_rerun_${index + 1}`
                        : `${baseFilename}_rerun`;
                    
                    successfulImages.push({
                        id: `${Date.now()}-${index}`,
                        base64,
                        prompt: finalPrompt,
                        filename: finalFilename,
                        aspectRatio: finalAspectRatio,
                        createdAt: new Date().toISOString(),
                        isDownloaded: false,
                    });
                } else {
                    console.error(`Image generation failed for promise ${index}:`, result.reason);
                    const reasonMessage = result.reason instanceof Error ? result.reason.message : String(result.reason);
                    addLog(LogLevel.ERROR, `Image Generation Failed (Partial Rerun)`, { index, reason: reasonMessage });
                    failedReasons.push(reasonMessage);
                }
            });

            if (successfulImages.length > 0) {
                setGeneratedImages(prev => [...successfulImages, ...prev]);
                playBeep();
            }

            if (failedReasons.length > 0) {
                const errorMessage = `Failed to generate ${failedReasons.length} of ${genSettings.numberOfImages} image(s) on rerun. Errors: ${failedReasons.join(', ')}`;
                setError(errorMessage);
                if (successfulImages.length === 0) {
                    playErrorBeep();
                }
            }

        } catch (e: any) {
            console.error(e);
            const errorMessage = e.message || 'An unknown error occurred during generation.';
            setError(errorMessage);
            addLog(LogLevel.ERROR, 'Rerun Generation Failed', e);
            playErrorBeep();
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetOptions = () => {
        setGenSettings(DEFAULT_GEN_SETTINGS);
        setGeneratedImages([]);
        addLog(LogLevel.INFO, 'App Reset', 'All generation settings, prompt, and images have been cleared.');
    };

    const handleImageFileSelected = (file: File) => {
        if (!file || !file.type.startsWith('image/')) {
            setError('Please select a valid image file (e.g., PNG, JPG, GIF, WEBP).');
            playErrorBeep();
            return;
        }

        const reader = new FileReader();
        reader.onload = async (e) => {
            const base64DataUrl = e.target?.result as string;
            
            setGenSettings(p => ({ ...p, prompt: '' }));
            setIsAnalyzingImage(true);
            setError(null);
            
            try {
                const analysis = await generatePromptFromImage(base64DataUrl, allStyles, settings, addLog);

                const ratioValue = analysis.aspectRatio;
                const ratioMap: Record<AspectRatio, number> = { '1:1': 1, '4:3': 4/3, '3:4': 3/4, '16:9': 16/9, '9:16': 9/16 };
                let closestRatio: AspectRatio = '1:1';
                let minDiff = Infinity;

                (Object.keys(ratioMap) as AspectRatio[]).forEach(r => {
                    const diff = Math.abs(ratioValue - ratioMap[r]);
                    if (diff < minDiff) {
                        minDiff = diff;
                        closestRatio = r;
                    }
                });
                
                const uploadedImage: GeneratedImage = {
                    id: `uploaded-${Date.now()}`,
                    base64: base64DataUrl.split(',')[1],
                    prompt: 'Source Image (Uploaded by User)',
                    filename: file.name.replace(/\.[^/.]+$/, ""),
                    aspectRatio: closestRatio,
                    createdAt: new Date().toISOString(),
                    isDownloaded: false,
                };
                setGeneratedImages(prev => [uploadedImage, ...prev]);

                setGenSettings(p => ({
                    ...p, 
                    prompt: analysis.prompt,
                    imageStyles: analysis.styles,
                    overrideAspectRatio: closestRatio,
                    genre: 'Silent Comic',
                    numberOfPanels: 1,
                    textOption: 'none',
                    numberOfImages: 4,
                }));
                
            } catch (err: any) {
                setError(err.message || "Failed to analyze image and generate prompt.");
                playErrorBeep();
                addLog(LogLevel.ERROR, 'Image Analysis Failed in App', err);
            } finally {
                setIsAnalyzingImage(false);
            }
        };
        reader.onerror = () => {
            setError("Failed to read the selected file.");
            playErrorBeep();
        };
        reader.readAsDataURL(file);
    };


    const handleImageUploadClick = () => imageFileInputRef.current?.click();

    const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            handleImageFileSelected(file);
        }
        if (event.target) {
            event.target.value = '';
        }
    };
    
    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current++;
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current--;
        if (dragCounter.current === 0) {
            setIsDragging(false);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        dragCounter.current = 0;
        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleImageFileSelected(file);
        }
    };

    const handleAcceptSuggestion = (newPrompt: string) => {
        addLog(LogLevel.INFO, 'User accepted prompt suggestion', { newPrompt });
        setGenSettings(prev => ({ ...prev, prompt: newPrompt }));
        setTimeout(() => {
            handleGenerate();
        }, 100);
    };

    const headerButtonConfig = [
      { id: 'save', title: 'Save Session', description: 'Save your current prompt and all settings to a file.', icon: <SaveIcon />, action: openSaveSessionDialog },
      { id: 'load', title: 'Load Session', description: 'Load a previously saved session file to restore your settings.', icon: <UploadIcon />, action: handleLoadSessionClick },
      { id: 'reset', title: 'Reset App', description: 'Reset all generation options, clear the prompt, and remove all images from the gallery.', icon: <RefreshIcon />, action: handleResetOptions },
      { id: 'settings', title: 'Settings', description: 'Configure your API key and preferred AI models.', icon: <SettingsIcon />, action: () => openDialog('settings') },
      { id: 'console', title: 'Console Log', description: 'View detailed logs of AI requests and responses for troubleshooting.', icon: <ConsoleIcon />, action: () => openDialog('console') },
      { id: 'manual', title: 'How to Use', description: 'Open the user manual for a complete guide to all features.', icon: <HelpIcon />, action: () => openDialog('manual') },
      { id: 'about', title: 'About', description: 'Learn more about the Comic Maker application and its creators.', icon: <InfoIcon />, action: () => openDialog('about') },
      { id: 'tos', title: 'Terms of Service', description: 'Read the terms of service for using this application.', icon: <FileTextIcon />, action: () => openDialog('tos') },
      { id: 'cookie', title: 'Privacy Policy', description: 'Understand how your data is stored and used.', icon: <CookieIcon />, action: () => openDialog('cookie') },
    ];

    const Dropdown = ({
        label,
        value,
        options,
        isOpen,
        setIsOpen,
        onChange,
        displayTransform,
        buttonRef,
        disabled,
    }: {
        label: string;
        value: any;
        options: any[];
        isOpen: boolean;
        setIsOpen: (isOpen: boolean) => void;
        onChange: (value: any) => void;
        displayTransform: (value: any) => string;
        buttonRef: React.RefObject<HTMLDivElement>;
        disabled: boolean;
    }) => (
        <div className="relative w-full" ref={buttonRef}>
            <button
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className="w-full h-full px-4 py-3 bg-katje-light-surface dark:bg-katje-dark-surface border border-katje-light-border dark:border-katje-dark-border rounded-md flex items-center justify-between disabled:opacity-50 text-left"
            >
                <div>
                    <p className="text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">{label}</p>
                    <p className="truncate font-semibold">{displayTransform(value)}</p>
                </div>
                <ChevronDownIcon className={`h-5 w-5 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="origin-top-right absolute left-0 mt-2 w-full rounded-md shadow-lg bg-katje-light-surface dark:bg-katje-dark-surface ring-1 ring-black ring-opacity-5 z-50">
                    <div className="py-1 max-h-60 overflow-y-auto">
                        {options.map((opt) => (
                            <a
                                key={opt.id || opt}
                                href="#"
                                onClick={(e) => {
                                    e.preventDefault();
                                    onChange(opt.id || opt);
                                    setIsOpen(false);
                                }}
                                className="block px-4 py-2 text-sm text-katje-light-text-primary dark:text-katje-dark-text-primary hover:bg-katje-light-border dark:hover:bg-katje-dark-border"
                            >
                                {opt.label || opt}
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
    
    const renderGallery = () => {
        if (isLoading && generatedImages.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center text-katje-light-text-secondary dark:text-katje-dark-text-secondary p-8">
                    <LogoIcon className="w-24 h-24 animate-pulse" />
                    <h3 className="text-2xl font-semibold mt-4">Generating your masterpiece...</h3>
                    <p className="mt-2 max-w-md">This can take a moment. The AI is working hard!</p>
                </div>
            );
        }
        if (!isLoading && generatedImages.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center text-katje-light-text-secondary dark:text-katje-dark-text-secondary p-8">
                    <h3 className="text-2xl font-semibold">Your comics will appear here</h3>
                    <p className="mt-2 max-w-md">Start by typing an idea in the prompt box below and click "Generate Comic".</p>
                </div>
            );
        }
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 p-8">
                {generatedImages.map(img => (
                    <ImageCard key={img.id} image={img} onDelete={handleDeleteImage} onZoom={setZoomedImage} onShowInfo={setImageInfo} onDownload={handleDownloadImage} />
                ))}
            </div>
        );
    };


    return (
        <div 
            className="h-screen w-screen flex flex-col bg-katje-light-bg dark:bg-katje-dark-bg text-katje-light-text-primary dark:text-katje-dark-text-primary overflow-hidden"
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
             <input type="file" ref={sessionFileInputRef} onChange={handleSessionFileChange} accept=".json" style={{ display: 'none' }} />
             <input type="file" ref={imageFileInputRef} onChange={handleImageFileChange} accept="image/png, image/jpeg, image/webp" style={{ display: 'none' }} />
            <header className="flex-shrink-0 z-40 bg-katje-light-surface/80 dark:bg-katje-dark-surface/80 backdrop-blur-md">
                <div className="flex items-center justify-between p-4 border-b border-katje-light-border dark:border-katje-dark-border">
                    <TooltipWrapper title="Comic Maker" description="An AI-powered comic generation studio.">
                      <div className="flex items-center gap-3">
                          <LogoIcon className="w-10 h-10" />
                          <h1 className="text-2xl font-bold tracking-tight">Comic Maker</h1>
                      </div>
                    </TooltipWrapper>
                    <nav className="flex items-center gap-1">
                        <TooltipWrapper title="Toggle Theme" description={`Switch to ${settings.theme === 'light' ? 'dark' : 'light'} mode.`}>
                           <button onClick={handleThemeToggle} className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-katje-dark-border transition-colors">
                             {settings.theme === 'light' ? <MoonIcon /> : <SunIcon />}
                           </button>
                        </TooltipWrapper>
                        {headerButtonConfig.map(btn => (
                            <TooltipWrapper key={btn.id} title={btn.title} description={btn.description}>
                              <button 
                                  onClick={btn.action} 
                                  className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-katje-dark-border transition-colors hidden sm:block"
                              >
                                  {btn.icon}
                              </button>
                            </TooltipWrapper>
                        ))}
                    </nav>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                <aside className="w-[20vw] flex-shrink-0 bg-katje-light-surface dark:bg-katje-dark-surface border-r border-katje-light-border dark:border-katje-dark-border p-4 overflow-y-auto">
                    <div className="flex flex-col gap-3">
                        <h2 className="text-lg font-bold mb-1">Options</h2>
                        <TooltipWrapper title="Genre" description="Choose the narrative style for your comic (e.g., Sci-Fi, Horror, Wholesome).">
                          <Dropdown
                              label="Genre"
                              value={genSettings.genre}
                              options={comicGenres}
                              isOpen={isGenreDropdownOpen}
                              setIsOpen={setIsGenreDropdownOpen}
                              onChange={(val) => setGenSettings(prev => ({...prev, genre: val}))}
                              displayTransform={(val) => val}
                              buttonRef={genreDropdownRef}
                              disabled={isLoading || isAnalyzingImage}
                          />
                        </TooltipWrapper>
                        <TooltipWrapper title="Panels" description="Select the number of panels for your comic strip. 4 panels will be a 2x2 grid.">
                          <Dropdown
                              label="Panels"
                              value={genSettings.numberOfPanels}
                              options={PANEL_OPTIONS}
                              isOpen={isPanelDropdownOpen}
                              setIsOpen={setIsPanelDropdownOpen}
                              onChange={(val) => setGenSettings(prev => ({...prev, numberOfPanels: val}))}
                              displayTransform={(val) => `${val} Panel${val > 1 ? 's' : ''}`}
                              buttonRef={panelDropdownRef}
                              disabled={isLoading || isAnalyzingImage}
                          />
                        </TooltipWrapper>
                        <TooltipWrapper title="Text Option" description="Control how text appears in your comic. 'Auto' lets the AI decide.">
                           <Dropdown
                              label="Text"
                              value={genSettings.textOption}
                              options={TEXT_OPTIONS}
                              isOpen={isTextDropdownOpen}
                              setIsOpen={setIsTextDropdownOpen}
                              onChange={(val) => setGenSettings(prev => ({...prev, textOption: val}))}
                              displayTransform={(val) => TEXT_OPTIONS.find(o => o.id === val)?.label || ''}
                              buttonRef={textDropdownRef}
                              disabled={isLoading || isAnalyzingImage}
                          />
                        </TooltipWrapper>
                        <TooltipWrapper title="Aspect Ratio" description="Set the image dimensions. 'Auto' lets the AI choose the best ratio for the scene.">
                          <Dropdown
                              label="Ratio"
                              value={genSettings.overrideAspectRatio}
                              options={['auto', ...ASPECT_RATIOS]}
                              isOpen={isRatioDropdownOpen}
                              setIsOpen={setIsRatioDropdownOpen}
                              onChange={(val) => setGenSettings(prev => ({...prev, overrideAspectRatio: val}))}
                              displayTransform={(val) => val.charAt(0).toUpperCase() + val.slice(1)}
                              buttonRef={ratioDropdownRef}
                              disabled={isLoading || isAnalyzingImage}
                          />
                        </TooltipWrapper>
                        <TooltipWrapper title="Image Count" description="Generate multiple comic variations at once to explore different artistic styles.">
                          <Dropdown
                              label="Images"
                              value={genSettings.numberOfImages}
                              options={IMAGE_COUNT_OPTIONS}
                              isOpen={isImageCountDropdownOpen}
                              setIsOpen={setIsImageCountDropdownOpen}
                              onChange={(val) => setGenSettings(prev => ({...prev, numberOfImages: val}))}
                              displayTransform={(val) => `${val} Image${val > 1 ? 's' : ''}`}
                              buttonRef={imageCountDropdownRef}
                              disabled={isLoading || isAnalyzingImage}
                          />
                        </TooltipWrapper>
                        <TooltipWrapper title="Image Style" description="Open a dialog to select from dozens of artistic and photographic styles to combine.">
                           <div className="relative w-full">
                              <button
                                  type="button"
                                  onClick={() => !(isLoading || isAnalyzingImage) && setIsStyleDialogOpen(true)}
                                  disabled={isLoading || isAnalyzingImage}
                                  className="w-full h-full px-4 py-3 bg-katje-light-surface dark:bg-katje-dark-surface border border-katje-light-border dark:border-katje-dark-border rounded-md flex items-center justify-between disabled:opacity-50 text-left"
                              >
                                  <div>
                                      <p className="text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">Style</p>
                                      <p className="truncate font-semibold">{genSettings.imageStyles.length > 0 ? `${genSettings.imageStyles.length} selected` : 'Default'}</p>
                                  </div>
                                  <ChevronDownIcon className="h-5 w-5 flex-shrink-0" />
                              </button>
                          </div>
                        </TooltipWrapper>
                    </div>
                    <div className="w-full border-t border-katje-light-border dark:border-katje-dark-border my-4"></div>

                    <div className="w-full flex flex-col items-center gap-2">
                        <h3 className="font-semibold text-katje-light-text-secondary dark:text-katje-dark-text-secondary">Creative Tools</h3>
                        <TooltipWrapper title="Inspire Me!" description="Generate a list of unique comic ideas. Click one to use it as your prompt.">
                           <button
                              onClick={handleInspireMe}
                              disabled={isLoading || isFetchingIdeas || isEnhancing || isAnalyzingImage}
                              className="w-full px-4 py-2 font-medium bg-transparent rounded-md border border-katje-light-border dark:border-katje-dark-border hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm"
                          >
                              <LightbulbIcon className="w-5 h-5" />
                              <span>Inspire Me!</span>
                          </button>
                        </TooltipWrapper>
                        <TooltipWrapper title="Enhance Prompt" description="Rewrite your current prompt to be more detailed and visually descriptive.">
                           <button
                              onClick={handleEnhancePrompt}
                              disabled={isLoading || isFetchingIdeas || isEnhancing || isAnalyzingImage || !genSettings.prompt.trim()}
                              className="w-full px-4 py-2 font-medium bg-transparent rounded-md border border-katje-light-border dark:border-katje-dark-border hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm"
                          >
                              {isEnhancing ? (
                                  <>
                                      <svg className="animate-spin -ml-1 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                      <span>Enhancing...</span>
                                  </>
                              ) : (
                                  <>
                                      <SparklesIcon className="w-5 h-5 text-katje-primary" />
                                      <span>Enhance Prompt</span>
                                  </>
                              )}
                          </button>
                        </TooltipWrapper>
                        <TooltipWrapper title="Randomize All!" description="Feeling lucky? Get a new random prompt and randomize all generation settings.">
                           <button
                              onClick={handleRandomize}
                              disabled={isLoading || isFetchingIdeas || isEnhancing || isAnalyzingImage}
                              className="w-full px-4 py-2 font-medium bg-transparent rounded-md border border-katje-light-border dark:border-katje-dark-border hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm"
                          >
                              <DiceIcon className="w-5 h-5 text-katje-secondary" />
                              <span>Randomize All!</span>
                          </button>
                        </TooltipWrapper>
                    </div>

                    {(isFetchingIdeas || promptIdeas.length > 0) && (
                        <div className="w-full mt-4 p-3 bg-katje-light-bg dark:bg-katje-dark-bg rounded-lg border border-katje-light-border dark:border-katje-dark-border flex-grow overflow-y-auto">
                            {isFetchingIdeas ? (
                                <div className="flex items-center justify-center h-full text-sm text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
                                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Getting ideas...
                                </div>
                            ) : (
                                <>
                                <h4 className="font-semibold text-sm mb-2">Click an idea to use it:</h4>
                                <ul className="space-y-1">
                                    {promptIdeas.map((idea, i) => (
                                        <li 
                                            key={i} 
                                            onClick={() => { 
                                                setGenSettings(p => ({...p, prompt: idea})); 
                                                setPromptIdeas([]); 
                                            }} 
                                            className="text-sm p-2 rounded-md cursor-pointer hover:bg-katje-light-border dark:hover:bg-katje-dark-border transition-colors"
                                        >
                                            {idea}
                                        </li>
                                    ))}
                                </ul>
                                </>
                            )}
                        </div>
                    )}
                </aside>

                <main className="flex-1 overflow-y-auto relative">
                     {isDragging && (
                        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 border-4 border-dashed border-katje-primary rounded-lg pointer-events-none">
                            <p className="text-2xl font-bold text-white">Drop Image to Analyze</p>
                        </div>
                    )}
                    {error && (
                        <div className="p-4 mx-8 mt-8 bg-red-100 dark:bg-red-900/30 border border-red-500/50 rounded-lg text-red-700 dark:text-red-300 text-center text-sm">
                            <p><strong>Error:</strong> {error}</p>
                        </div>
                    )}
                    {renderGallery()}
                </main>
                
                <aside className="w-[20vw] flex-shrink-0 bg-katje-light-surface dark:bg-katje-dark-surface border-l border-katje-light-border dark:border-katje-dark-border p-4 flex flex-col items-center">
                    <div className="w-full">
                        <TooltipWrapper title="Generate Comic" description="Brings your prompt to life! Generates the comic based on your current settings.">
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || isFetchingIdeas || isEnhancing || isAnalyzingImage}
                                className="w-full px-6 py-4 font-semibold text-white bg-katje-primary rounded-lg shadow-lg hover:bg-katje-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary disabled:bg-gray-500 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 text-lg"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Generating...</span>
                                    </>
                                ) : `Generate Comic`}
                            </button>
                        </TooltipWrapper>
                    </div>
                    <div className="w-full mt-auto">
                        <div className="w-full mb-4">
                            <h3 className={`font-semibold text-sm text-center text-katje-light-text-secondary dark:text-katje-dark-text-secondary mb-2 transition-opacity duration-300 ${activeTooltip ? 'opacity-100' : 'opacity-0'}`}>Contextual Help</h3>
                            <TooltipDisplay />
                        </div>
                        <TooltipWrapper title="Generate Comic" description="An alternative, more whimsical way to generate your comic.">
                            <img 
                              src="https://deviantporn.com/drawing.png" 
                              alt="Make some art!" 
                              onClick={!(isLoading || isFetchingIdeas || isEnhancing || isAnalyzingImage) ? handleGenerate : undefined} 
                              className={`w-full transition-all duration-300 ${isLoading || isFetchingIdeas || isEnhancing || isAnalyzingImage ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-105 active:scale-95'}`}
                            />
                        </TooltipWrapper>
                    </div>
                </aside>

            </div>

            <div className="flex-shrink-0 min-h-[20vh] bg-katje-light-surface dark:bg-katje-dark-surface border-t border-katje-light-border dark:border-katje-dark-border p-4 flex items-center gap-4">
                <TooltipWrapper title="Upload Image" description="Upload an image to generate a new prompt based on its content.">
                    <button
                        onClick={handleImageUploadClick}
                        disabled={isLoading || isAnalyzingImage}
                        className="p-3 rounded-lg border border-katje-light-border dark:border-katje-dark-border hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50 transition-all"
                    >
                        {isAnalyzingImage ? (
                            <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        ) : (
                            <ImageUploadIcon className="w-6 h-6" />
                        )}
                    </button>
                </TooltipWrapper>
                <div className="flex-1 flex flex-col gap-2 h-full">
                    <TooltipWrapper title="Prompt" description="This is where the magic begins. Write your comic idea here. Be as simple or as detailed as you like.">
                       <textarea
                          value={genSettings.prompt}
                          onChange={(e) => setGenSettings(prev => ({...prev, prompt: e.target.value}))}
                          onKeyDown={handleTextareaKeyDown}
                          placeholder="Describe your comic idea here... e.g., 'A cat astronaut discovering a planet made of yarn'"
                          className="w-full flex-1 p-3 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-md focus:ring-2 focus:ring-katje-primary resize-none"
                          disabled={isLoading || isEnhancing || isAnalyzingImage}
                      />
                    </TooltipWrapper>
                     <p className="text-xs text-center text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
                        &copy; {new Date().getFullYear()} Katje. Press <kbd>Enter</kbd> to generate, <kbd>Ctrl</kbd> + <kbd>Enter</kbd> for a new line.
                    </p>
                </div>
            </div>
            
            {/* Dialogs */}
            <SettingsDialog isOpen={activeDialog === 'settings'} onClose={() => setActiveDialog(null)} />
            <ConsoleDialog isOpen={activeDialog === 'console'} onClose={() => setActiveDialog(null)} />
            <AboutDialog isOpen={activeDialog === 'about'} onClose={() => setActiveDialog(null)} />
            <ContentDialogs activeDialog={activeDialog} onClose={() => setActiveDialog(null)} />
            <StyleDialog
                isOpen={isStyleDialogOpen}
                onClose={() => setIsStyleDialogOpen(false)}
                initialStyles={genSettings.imageStyles}
                onSave={(newStyles) => {
                    setGenSettings(prev => ({...prev, imageStyles: newStyles}));
                    addLog(LogLevel.INFO, 'Image styles updated', { count: newStyles.length, styles: newStyles });
                }}
            />
            <SaveSessionDialog
                isOpen={isSaveSessionDialogOpen}
                onClose={() => setIsSaveSessionDialogOpen(false)}
                onSave={executeSaveSession}
                initialName={genSettings.prompt.substring(0, 40).trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '') || 'comic_session'}
            />
            <ImageInfoDialog
                isOpen={!!imageInfo}
                onClose={() => setImageInfo(null)}
                image={imageInfo}
                onDownload={handleDownloadPrompt}
                onUse={handleUsePrompt}
                onRerun={handleRerunImage}
            />
             <ImagenFailureDialog
                isOpen={!!imagenFailureInfo}
                onClose={() => setImagenFailureInfo(null)}
                onAccept={handleAcceptSuggestion}
                reason={imagenFailureInfo?.reason || ''}
                suggestion={imagenFailureInfo?.suggestion || ''}
            />

            {/* Zoomed Image Viewer */}
            {zoomedImage && (
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm animate-fade-in cursor-pointer" 
                    onClick={() => setZoomedImage(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Zoomed Image Viewer"
                >
                    <img
                        src={`data:image/png;base64,${zoomedImage.base64}`}
                        alt={zoomedImage.prompt}
                        className="max-w-[85vw] max-h-[90vh] object-contain rounded-lg shadow-2xl cursor-default"
                        onClick={(e) => e.stopPropagation()}
                    />
                    {generatedImages.length > 1 && (
                        <>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleNavigateZoom('prev');
                                }}
                                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/40 text-white rounded-full hover:bg-black/70 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                                aria-label="Previous image"
                            >
                                <ChevronLeftIcon className="w-8 h-8" />
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleNavigateZoom('next');
                                }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/40 text-white rounded-full hover:bg-black/70 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                                aria-label="Next image"
                            >
                                <ChevronRightIcon className="w-8 h-8" />
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default App;
