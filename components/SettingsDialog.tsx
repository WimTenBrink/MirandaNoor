import React, { useState, useEffect, useMemo } from 'react';
import Dialog from './Dialog';
import { useSettings } from '../contexts/SettingsContext';
import { Settings, GEMINI_MODELS, IMAGEN_MODELS, SafetySetting, HARM_CATEGORIES, HARM_THRESHOLDS, HarmCategory, HarmBlockThreshold } from '../types';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

type LocalSettings = Omit<Settings, 'theme'>;
type ActiveTab = 'apiKey' | 'gemini' | 'imagen';

const formatCategoryName = (category: string) => {
  return category.replace('HARM_CATEGORY_', '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

const formatThresholdName = (threshold: string) => {
  return threshold.replace('BLOCK_', '').replace(/_/g, ' ').replace('AND', '&').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

const SafetySettingsEditor: React.FC<{
    safetySettings: SafetySetting[];
    onSafetyChange: (category: HarmCategory, threshold: HarmBlockThreshold) => void;
}> = ({ safetySettings, onSafetyChange }) => (
    <div className="space-y-4">
        <h3 className="text-md font-semibold text-katje-light-text-primary dark:text-katje-dark-text-primary">Safety Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HARM_CATEGORIES.map(category => (
                <div key={category}>
                    <label htmlFor={category} className="block mb-2 text-sm font-medium text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
                        {formatCategoryName(category)}
                    </label>
                    <select
                        id={category}
                        name={category}
                        value={safetySettings.find(s => s.category === category)?.threshold || HarmBlockThreshold.BLOCK_NONE}
                        onChange={(e) => onSafetyChange(category, e.target.value as HarmBlockThreshold)}
                        className="w-full px-3 py-2 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-md focus:ring-katje-primary focus:border-katje-primary"
                    >
                        {HARM_THRESHOLDS.map(threshold => (
                            <option key={threshold} value={threshold}>{formatThresholdName(threshold)}</option>
                        ))}
                    </select>
                </div>
            ))}
        </div>
        <p className="mt-2 text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">Note: Safety settings for Imagen models are for future use and not currently enforced by the API.</p>
    </div>
);


const SettingsDialog: React.FC<SettingsDialogProps> = ({ isOpen, onClose }) => {
  const { settings, setSettings } = useSettings();
  const [activeTab, setActiveTab] = useState<ActiveTab>('apiKey');
  const [localSettings, setLocalSettings] = useState<LocalSettings>({
      apiKey: settings.apiKey,
      geminiModel: settings.geminiModel,
      imagenModel: settings.imagenModel,
      modelStatusFilters: settings.modelStatusFilters,
      geminiSafetySettings: settings.geminiSafetySettings,
      imagenSafetySettings: settings.imagenSafetySettings,
  });

  useEffect(() => {
    if (isOpen) {
        setLocalSettings({
            apiKey: settings.apiKey,
            geminiModel: settings.geminiModel,
            imagenModel: settings.imagenModel,
            modelStatusFilters: settings.modelStatusFilters,
            geminiSafetySettings: settings.geminiSafetySettings,
            imagenSafetySettings: settings.imagenSafetySettings,
        });
        setActiveTab('apiKey');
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

  const handleSafetyChange = (modelType: 'gemini' | 'imagen') => (category: HarmCategory, threshold: HarmBlockThreshold) => {
    setLocalSettings(prev => {
        const key = modelType === 'gemini' ? 'geminiSafetySettings' : 'imagenSafetySettings';
        const updatedSettings = prev[key].map(setting => 
            setting.category === category ? { ...setting, threshold } : setting
        );
        return { ...prev, [key]: updatedSettings };
    });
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
      if (!filteredGeminiModels.some(m => m.name === localSettings.geminiModel) && filteredGeminiModels.length > 0) {
          setLocalSettings(prev => ({ ...prev, geminiModel: filteredGeminiModels[0].name }));
      }
  }, [filteredGeminiModels, localSettings.geminiModel]);
  
  useEffect(() => {
      if (!filteredImagenModels.some(m => m.name === localSettings.imagenModel) && filteredImagenModels.length > 0) {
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

  const TabButton: React.FC<{ tabId: ActiveTab, children: React.ReactNode }> = ({ tabId, children }) => (
      <button
          onClick={() => setActiveTab(tabId)}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === tabId
              ? 'border-katje-primary text-katje-primary'
              : 'border-transparent text-katje-light-text-secondary dark:text-katje-dark-text-secondary hover:border-katje-light-border dark:hover:border-katje-dark-border'
          }`}
      >
          {children}
      </button>
  );

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Settings">
      <div className="flex flex-col h-full -m-6">
        <div className="flex border-b border-katje-light-border dark:border-katje-dark-border px-6">
            <TabButton tabId="apiKey">API Key</TabButton>
            <TabButton tabId="gemini">Gemini</TabButton>
            <TabButton tabId="imagen">Imagen</TabButton>
        </div>
        <main className="flex-grow p-6 overflow-y-auto">
          {activeTab === 'apiKey' && (
             <div className="space-y-4">
                <InputLabel htmlFor="apiKey">Google AI API Key</InputLabel>
                <InputField
                  id="apiKey"
                  name="apiKey"
                  type="text"
                  autoComplete="on"
                  value={localSettings.apiKey}
                  onChange={handleChange}
                />
                 <div className="p-4 bg-katje-light-bg dark:bg-katje-dark-bg border-l-4 border-katje-primary rounded-r-lg">
                    <h4 className="font-bold text-katje-light-text-primary dark:text-katje-dark-text-primary">Why is an API Key Required?</h4>
                    <p className="mt-2 text-sm text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
                        This application is a public demo and runs entirely in your browser. To prevent misuse and manage costs, it does not use a shared, server-side API key. You must provide your own key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-katje-primary underline">Google AI Studio</a>.
                    </p>
                    <p className="mt-2 text-sm text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
                        Your key is stored securely in your browser's local storage and is only sent directly to Google's servers when you generate a comic. It is never seen by or stored on our servers.
                    </p>
                </div>
            </div>
          )}
          {activeTab === 'gemini' && (
              <div className="space-y-6">
                <div>
                  <InputLabel htmlFor="geminiModel">Gemini Model</InputLabel>
                  <SelectField id="geminiModel" name="geminiModel" value={localSettings.geminiModel} onChange={handleChange}>
                    {Object.entries(groupedGeminiModels).map(([status, models]) => (
                        <optgroup key={status} label={status}>
                            {models.map(model => <option key={model.name} value={model.name}>{model.name}</option>)}
                        </optgroup>
                    ))}
                  </SelectField>
                  <p className="mt-2 text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
                     {GEMINI_MODELS.find(m => m.name === localSettings.geminiModel)?.description || 'Select a model to see its description.'}
                  </p>
                </div>
                <div className="border-t border-katje-light-border dark:border-katje-dark-border pt-6">
                    <SafetySettingsEditor safetySettings={localSettings.geminiSafetySettings} onSafetyChange={handleSafetyChange('gemini')} />
                </div>
              </div>
          )}
           {activeTab === 'imagen' && (
              <div className="space-y-6">
                 <div>
                  <InputLabel htmlFor="imagenModel">Imagen Model</InputLabel>
                  <SelectField id="imagenModel" name="imagenModel" value={localSettings.imagenModel} onChange={handleChange}>
                     {Object.entries(groupedImagenModels).map(([status, models]) => (
                        <optgroup key={status} label={status}>
                            {models.map(model => <option key={model.name} value={model.name}>{model.name}</option>)}
                        </optgroup>
                    ))}
                  </SelectField>
                  <p className="mt-2 text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
                    {IMAGEN_MODELS.find(m => m.name === localSettings.imagenModel)?.description || 'Select a model to see its description.'}
                  </p>
                </div>
                 <div className="border-t border-katje-light-border dark:border-katje-dark-border pt-6">
                    <SafetySettingsEditor safetySettings={localSettings.imagenSafetySettings} onSafetyChange={handleSafetyChange('imagen')} />
                </div>
              </div>
          )}
        </main>
        <footer className="flex-shrink-0 mt-auto p-6 bg-katje-light-surface dark:bg-katje-dark-surface border-t border-katje-light-border dark:border-katje-dark-border flex justify-between items-center">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="text-sm font-medium mr-2 text-katje-light-text-secondary dark:text-katje-dark-text-secondary">Show:</p>
                {Object.keys(settings.modelStatusFilters).map(key => (
                <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                        type="checkbox"
                        name={key}
                        checked={localSettings.modelStatusFilters[key as keyof typeof localSettings.modelStatusFilters]}
                        onChange={handleFilterChange}
                        className="w-4 h-4 rounded border-katje-light-border dark:border-katje-dark-border text-katje-primary focus:ring-katje-primary"
                    />
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                </label>
                ))}
            </div>
            <div className="flex items-center gap-4">
                 <button
                    onClick={onClose}
                    type="button"
                    className="px-4 py-2 font-medium text-katje-light-text-secondary dark:text-katje-dark-text-secondary bg-transparent rounded-md border border-katje-light-border dark:border-katje-dark-border hover:bg-black/5 dark:hover:bg-white/5"
                >
                    Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-6 py-2 font-semibold text-white bg-katje-primary rounded-md hover:bg-katje-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary"
                >
                  Save Settings
                </button>
            </div>
        </footer>
      </div>
    </Dialog>
  );
};

export default SettingsDialog;
