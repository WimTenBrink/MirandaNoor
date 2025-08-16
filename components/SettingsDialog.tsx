import React, { useState, useEffect, useMemo } from 'react';
import Dialog from './Dialog';
import { useSettings } from '../contexts/SettingsContext';
import { Settings, GEMINI_MODELS, IMAGEN_MODELS } from '../types';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

type LocalSettings = Omit<Settings, 'theme'>;

const SettingsDialog: React.FC<SettingsDialogProps> = ({ isOpen, onClose }) => {
  const { settings, setSettings } = useSettings();
  const [localSettings, setLocalSettings] = useState<LocalSettings>({
      apiKey: settings.apiKey,
      geminiModel: settings.geminiModel,
      imagenModel: settings.imagenModel,
      modelStatusFilters: settings.modelStatusFilters
  });

  useEffect(() => {
    if (isOpen) {
        setLocalSettings({
            apiKey: settings.apiKey,
            geminiModel: settings.geminiModel,
            imagenModel: settings.imagenModel,
            modelStatusFilters: settings.modelStatusFilters
        });
    }
  }, [settings, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLocalSettings(prev => ({ ...prev, [name]: value }));
  };
  
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setLocalSettings(prev => ({
        ...prev,
        modelStatusFilters: {
            ...prev.modelStatusFilters,
            [name]: checked
        }
    }));
  };


  const handleSave = () => {
    setSettings(localSettings);
    onClose();
  };
  
  const filteredGeminiModels = useMemo(() => {
    const allowedStatuses = ['Stable', 'Active'];
    if (localSettings.modelStatusFilters.preview) allowedStatuses.push('Preview');
    if (localSettings.modelStatusFilters.deprecated) allowedStatuses.push('Deprecated');
    if (localSettings.modelStatusFilters.experimental) allowedStatuses.push('Experimental');
    
    return GEMINI_MODELS.filter(model => allowedStatuses.includes(model.status as any));
  }, [localSettings.modelStatusFilters]);

  const filteredImagenModels = useMemo(() => {
    const allowedStatuses = ['Stable', 'Active'];
    if (localSettings.modelStatusFilters.preview) allowedStatuses.push('Preview');
    if (localSettings.modelStatusFilters.deprecated) allowedStatuses.push('Deprecated');
    if (localSettings.modelStatusFilters.experimental) allowedStatuses.push('Experimental');
    
    return IMAGEN_MODELS.filter(model => allowedStatuses.includes(model.status as any));
  }, [localSettings.modelStatusFilters]);

  useEffect(() => {
      const isCurrentGeminiVisible = filteredGeminiModels.some(m => m.name === localSettings.geminiModel);
      if (!isCurrentGeminiVisible && filteredGeminiModels.length > 0) {
          setLocalSettings(prev => ({ ...prev, geminiModel: filteredGeminiModels[0].name }));
      }
  }, [filteredGeminiModels, localSettings.geminiModel]);
  
  useEffect(() => {
      const isCurrentImagenVisible = filteredImagenModels.some(m => m.name === localSettings.imagenModel);
      if (!isCurrentImagenVisible && filteredImagenModels.length > 0) {
          setLocalSettings(prev => ({ ...prev, imagenModel: filteredImagenModels[0].name }));
      }
  }, [filteredImagenModels, localSettings.imagenModel]);


  const groupModelsByStatus = (models: typeof GEMINI_MODELS) => {
      return models.reduce((acc, model) => {
          (acc[model.status] = acc[model.status] || []).push(model);
          return acc;
      }, {} as Record<string, typeof GEMINI_MODELS>);
  };

  const groupedGeminiModels = groupModelsByStatus(filteredGeminiModels);
  const groupedImagenModels = groupModelsByStatus(filteredImagenModels);


  const InputLabel: React.FC<{ htmlFor: string, children: React.ReactNode }> = ({ htmlFor, children }) => (
    <label htmlFor={htmlFor} className="block mb-2 text-sm font-medium text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
      {children}
    </label>
  );

  const InputField: React.FC<{ id: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, autoComplete?: string }> = (props) => (
    <input
      {...props}
      className="w-full px-3 py-2 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-md focus:ring-katje-primary focus:border-katje-primary"
    />
  );
  
  const SelectField: React.FC<{ id: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, children: React.ReactNode }> = (props) => (
      <select 
        {...props} 
        className="w-full px-3 py-2 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-md focus:ring-katje-primary focus:border-katje-primary"
      />
  );

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Settings">
      <div className="space-y-6">
        <div>
          <InputLabel htmlFor="apiKey">Google AI API Key</InputLabel>
          <InputField
            id="apiKey"
            name="apiKey"
            type="text"
            autoComplete="on"
            value={localSettings.apiKey}
            onChange={handleChange}
          />
          <p className="mt-2 text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">Your API key is stored only in your browser's local storage.</p>
        </div>
        
        <div>
          <InputLabel htmlFor="modelFilters">Model Visibility</InputLabel>
           <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2">
                {Object.keys(settings.modelStatusFilters).map(key => (
                <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                    type="checkbox"
                    name={key}
                    checked={localSettings.modelStatusFilters[key as keyof typeof localSettings.modelStatusFilters]}
                    onChange={handleFilterChange}
                    className="w-4 h-4 rounded border-katje-light-border dark:border-katje-dark-border text-katje-primary focus:ring-katje-primary"
                    />
                    Show {key.charAt(0).toUpperCase() + key.slice(1)}
                </label>
                ))}
            </div>
          <p className="mt-2 text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">Stable and Active models are always shown.</p>
        </div>

        <div>
          <InputLabel htmlFor="geminiModel">Gemini Model</InputLabel>
          <SelectField
            id="geminiModel"
            name="geminiModel"
            value={localSettings.geminiModel}
            onChange={handleChange}
          >
            {Object.entries(groupedGeminiModels).map(([status, models]) => (
                <optgroup key={status} label={status}>
                    {models.map(model => (
                        <option key={model.name} value={model.name}>{model.name}</option>
                    ))}
                </optgroup>
            ))}
          </SelectField>
          <p className="mt-2 text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
             {GEMINI_MODELS.find(m => m.name === localSettings.geminiModel)?.description || 'Select a model to see its description.'}
          </p>
        </div>

        <div>
          <InputLabel htmlFor="imagenModel">Imagen Model</InputLabel>
          <SelectField
            id="imagenModel"
            name="imagenModel"
            value={localSettings.imagenModel}
            onChange={handleChange}
          >
             {Object.entries(groupedImagenModels).map(([status, models]) => (
                <optgroup key={status} label={status}>
                    {models.map(model => (
                        <option key={model.name} value={model.name}>{model.name}</option>
                    ))}
                </optgroup>
            ))}
          </SelectField>
          <p className="mt-2 text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
            {IMAGEN_MODELS.find(m => m.name === localSettings.imagenModel)?.description || 'Select a model to see its description.'}
          </p>
        </div>
      </div>
      <div className="mt-8 text-right">
        <button
          onClick={handleSave}
          className="px-6 py-2 font-semibold text-white bg-katje-primary rounded-md hover:bg-katje-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary"
        >
          Save Settings
        </button>
      </div>
    </Dialog>
  );
};

export default SettingsDialog;