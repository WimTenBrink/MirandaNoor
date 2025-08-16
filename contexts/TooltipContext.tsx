import React, { createContext, useState, useContext, ReactNode } from 'react';

interface TooltipContent {
  title: string;
  description: string;
}

interface TooltipContextType {
  activeTooltip: TooltipContent | null;
  showTooltip: (title: string, description: string) => void;
  hideTooltip: () => void;
}

const TooltipContext = createContext<TooltipContextType | undefined>(undefined);

export const TooltipProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTooltip, setActiveTooltip] = useState<TooltipContent | null>(null);

  const showTooltip = (title: string, description: string) => {
    setActiveTooltip({ title, description });
  };

  const hideTooltip = () => {
    setActiveTooltip(null);
  };
  
  // A common issue in complex apps is over-optimization with useMemo/useCallback,
  // which can lead to stale closures or incorrect dependency arrays, preventing updates.
  // By creating a fresh value object on each render where the state has actually changed,
  // we ensure React's context consumers always get the latest state without fail.
  // This is more robust for a simple context like this one.
  return (
    <TooltipContext.Provider value={{ activeTooltip, showTooltip, hideTooltip }}>
      {children}
    </TooltipContext.Provider>
  );
};

export const useTooltip = (): TooltipContextType => {
  const context = useContext(TooltipContext);
  if (context === undefined) {
    throw new Error('useTooltip must be used within a TooltipProvider');
  }
  return context;
};
