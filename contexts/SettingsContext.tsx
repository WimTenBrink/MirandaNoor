import React from 'react';
import { createContext, useContext, ReactNode, useEffect } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { Settings } from '../types';

interface SettingsContextType {
  settings: Settings;
  setSettings: (newSettings: Partial<Settings>) => void;
  toggleTheme: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const defaultSettings: Settings = {
  apiKey: '',
  geminiModel: 'gemini-2.5-flash',
  imagenModel: 'imagen-4.0-generate-001',
  theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  modelStatusFilters: {
    preview: false,
    deprecated: false,
    experimental: false,
  },
};

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettingsInternal] = useLocalStorage<Settings>('comic-maker-settings', defaultSettings);

  useEffect(() => {
    const root = window.document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const setSettings = (newSettings: Partial<Settings>) => {
    setSettingsInternal(prev => ({ ...prev, ...newSettings }));
  };

  const toggleTheme = () => {
    setSettingsInternal(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  return (
    <SettingsContext.Provider value={{ settings, setSettings, toggleTheme }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
