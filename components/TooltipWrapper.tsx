
import React from 'react';
import { useTooltip } from '../contexts/TooltipContext';

interface TooltipWrapperProps {
  children: React.ReactNode;
  title: string;
  description: string;
  className?: string;
}

const TooltipWrapper: React.FC<TooltipWrapperProps> = ({ children, title, description, className }) => {
  const { showTooltip, hideTooltip } = useTooltip();

  return (
    <div
      className={className}
      onMouseEnter={() => showTooltip(title, description)}
      onMouseLeave={hideTooltip}
    >
      {children}
    </div>
  );
};

export default TooltipWrapper;