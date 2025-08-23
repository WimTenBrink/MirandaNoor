import React, { useState, useEffect } from 'react';
import Dialog from './Dialog';
import { SparklesIcon } from './icons/Icons';

interface ImagenFailureDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: (newPrompt: string) => void;
  reason: string;
  suggestion: string;
}

const ImagenFailureDialog: React.FC<ImagenFailureDialogProps> = ({
  isOpen,
  onClose,
  onAccept,
  reason,
  suggestion,
}) => {
  const [newPrompt, setNewPrompt] = useState(suggestion);

  useEffect(() => {
    if (isOpen) {
      setNewPrompt(suggestion);
    }
  }, [isOpen, suggestion]);

  const handleAccept = () => {
    onAccept(newPrompt);
    onClose();
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Image Generation Failed">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-katje-light-text-primary dark:text-katje-dark-text-primary mb-2">
            Probable Reason
          </h3>
          <div className="p-4 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-md">
            <p className="text-sm text-katje-light-text-secondary dark:text-katje-dark-text-secondary">
              {reason}
            </p>
          </div>
        </div>

        <div>
            <h3 className="text-lg font-semibold text-katje-light-text-primary dark:text-katje-dark-text-primary mb-2 flex items-center gap-2">
                <SparklesIcon className="w-5 h-5 text-katje-primary" />
                Suggested Improvement
            </h3>
            <textarea
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                rows={6}
                className="w-full p-3 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-md focus:ring-2 focus:ring-katje-primary resize-y"
            />
            <p className="text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary mt-1">
                You can edit this suggestion before accepting.
            </p>
        </div>

        <footer className="mt-8 flex justify-end items-center gap-4">
          <button
            onClick={onClose}
            type="button"
            className="px-4 py-2 font-medium text-katje-light-text-secondary dark:text-katje-dark-text-secondary bg-transparent rounded-md border border-katje-light-border dark:border-katje-dark-border hover:bg-black/5 dark:hover:bg-white/5"
          >
            Decline
          </button>
          <button
            onClick={handleAccept}
            className="px-6 py-2 font-semibold text-white bg-katje-primary rounded-md hover:bg-katje-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary"
          >
            Accept & Retry Generation
          </button>
        </footer>
      </div>
    </Dialog>
  );
};

export default ImagenFailureDialog;
