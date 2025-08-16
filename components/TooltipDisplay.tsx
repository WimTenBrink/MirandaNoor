

import React from 'react';
import { useTooltip } from '../contexts/TooltipContext';

const TooltipDisplay: React.FC = () => {
  const { activeTooltip } = useTooltip();

  return (
    <div className={`w-full transition-all duration-300 ease-in-out overflow-hidden ${activeTooltip ? 'max-h-40' : 'max-h-0'}`}>
        <div className={`p-3 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-lg transition-opacity duration-150 ${activeTooltip ? 'opacity-100' : 'opacity-0'}`}>
            <h4 className="font-bold text-katje-primary">{activeTooltip?.title}</h4>
            <p className="text-sm text-katje-light-text-secondary dark:text-katje-dark-text-secondary">{activeTooltip?.description}</p>
        </div>
    </div>
  );
};

export default TooltipDisplay;