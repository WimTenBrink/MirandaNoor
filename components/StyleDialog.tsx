import React, { useState, useEffect } from 'react';
import Dialog from './Dialog';
import { useLog } from '../contexts/LogContext';
import { LogLevel } from '../types';

interface StyleCategory {
  name: string;
  styles: string[];
}

interface StyleDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (styles: string[]) => void;
  initialStyles: string[];
}

const StyleDialog: React.FC<StyleDialogProps> = ({ isOpen, onClose, onSave, initialStyles }) => {
  const { addLog } = useLog();
  const [categories, setCategories] = useState<StyleCategory[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>(initialStyles);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedStyles(initialStyles);
      const fetchStyles = async () => {
        if (categories.length > 0) {
            setIsLoading(false);
            return;
        };
        setIsLoading(true);
        setError(null);
        try {
          addLog(LogLevel.INFO, 'Fetching image styles', { file: '/styles.json' });
          const res = await fetch('/styles.json');
          if (!res.ok) throw new Error('Failed to fetch styles data');
          const data: { categories: StyleCategory[] } = await res.json();
          setCategories(data.categories);
          addLog(LogLevel.INFO, 'Image styles loaded', {});
        } catch (err: any) {
          setError(err.message);
          addLog(LogLevel.ERROR, 'Failed to load image styles', { error: err.message });
        } finally {
          setIsLoading(false);
        }
      };
      fetchStyles();
    }
  }, [isOpen, initialStyles, addLog, categories.length]);

  const handleToggleStyle = (style: string) => {
    setSelectedStyles(prev =>
      prev.includes(style)
        ? prev.filter(s => s !== style)
        : [...prev, style]
    );
  };

  const handleSave = () => {
    onSave(selectedStyles);
    onClose();
  };
  
  const handleClear = () => {
    setSelectedStyles([]);
  }

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Select Image Style">
      <div className="flex flex-col h-full">
        <main className="flex-grow overflow-y-auto -mr-6 pr-6">
            {isLoading && <p className="text-center">Loading styles...</p>}
            {error && <p className="text-center text-red-500">Error: {error}</p>}
            {!isLoading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
                {categories.map(category => (
                <div key={category.name}>
                    <h3 className="text-lg font-semibold mb-3 text-katje-primary border-b border-katje-light-border dark:border-katje-dark-border pb-2">{category.name}</h3>
                    <div className="space-y-2">
                    {category.styles.map(style => (
                        <label key={style} className="flex items-center gap-3 cursor-pointer p-1 rounded hover:bg-black/5 dark:hover:bg-white/5">
                        <input
                            type="checkbox"
                            checked={selectedStyles.includes(style)}
                            onChange={() => handleToggleStyle(style)}
                            className="w-4 h-4 rounded border-katje-light-border dark:border-katje-dark-border text-katje-primary focus:ring-katje-primary"
                        />
                        <span className="text-sm text-katje-light-text-secondary dark:text-katje-dark-text-secondary">{style}</span>
                        </label>
                    ))}
                    </div>
                </div>
                ))}
            </div>
            )}
        </main>
        <footer className="mt-6 pt-4 border-t border-katje-light-border dark:border-katje-dark-border flex justify-between items-center">
            <button
                onClick={handleClear}
                type="button"
                className="px-4 py-2 font-medium text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 rounded-md hover:bg-red-500/10"
            >
                Clear All
            </button>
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
                className="px-6 py-2 font-semibold text-white bg-katje-primary rounded-md hover:bg-katje-secondary"
            >
                Apply Styles ({selectedStyles.length})
            </button>
          </div>
        </footer>
      </div>
    </Dialog>
  );
};

export default StyleDialog;
