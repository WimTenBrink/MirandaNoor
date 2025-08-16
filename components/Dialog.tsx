import React, { useEffect, useRef } from 'react';
import { CloseIcon } from './icons/Icons';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Dialog: React.FC<DialogProps> = ({ isOpen, onClose, title, children }) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      dialogRef.current?.focus();
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
      onClick={handleOverlayClick}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative flex flex-col w-[95vw] h-[95vh] bg-katje-light-surface dark:bg-katje-dark-surface text-katje-light-text-primary dark:text-katje-dark-text-primary rounded-lg shadow-xl outline-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <header className="flex items-center justify-between p-4 border-b border-katje-light-border dark:border-katje-dark-border">
          <h2 id="dialog-title" className="text-2xl font-bold text-katje-light-text-primary dark:text-katje-dark-text-primary">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-katje-dark-border focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary"
            aria-label="Close dialog"
          >
            <CloseIcon className="w-6 h-6 text-katje-light-text-secondary dark:text-katje-dark-text-secondary" />
          </button>
        </header>
        <main className="flex-grow p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Dialog;