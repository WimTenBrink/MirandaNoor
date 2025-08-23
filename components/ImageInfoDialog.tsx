import React from 'react';
import Dialog from './Dialog';
import { GeneratedImage, AspectRatio } from '../types';
import { DownloadIcon, SendIcon, RefreshIcon } from './icons/Icons';

interface ImageInfoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  image: GeneratedImage | null;
  onDownload: (prompt: string, filename: string) => void;
  onUse: (prompt: string) => void;
  onRerun: (image: GeneratedImage) => void;
}

const ActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; }> = ({ onClick, children }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-katje-light-text-secondary dark:text-katje-dark-text-secondary bg-transparent rounded-md border border-katje-light-border dark:border-katje-dark-border hover:bg-black/5 dark:hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary"
  >
    {children}
  </button>
);

const ImageInfoDialog: React.FC<ImageInfoDialogProps> = ({ isOpen, onClose, image, onDownload, onUse, onRerun }) => {
  if (!isOpen || !image) return null;

  const handleDownloadClick = () => {
    onDownload(image.prompt, image.filename);
  };

  const handleUseClick = () => {
    onUse(image.prompt);
  };
  
  const handleRerunClick = () => {
    onRerun(image);
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Image Generation Prompt">
      <div className="flex flex-col h-full">
        <div className="flex-grow p-4 bg-katje-light-bg dark:bg-katje-dark-bg border border-katje-light-border dark:border-katje-dark-border rounded-md overflow-y-auto">
          <p className="text-base whitespace-pre-wrap font-mono text-sm">{image.prompt}</p>
        </div>
        <footer className="mt-6 pt-4 border-t border-katje-light-border dark:border-katje-dark-border flex flex-wrap justify-end items-center gap-3">
          <ActionButton onClick={handleDownloadClick}>
            <DownloadIcon className="w-5 h-5" /> Download .txt
          </ActionButton>
          <ActionButton onClick={handleUseClick}>
            <SendIcon className="w-5 h-5" /> Use in Prompt Box
          </ActionButton>
          <ActionButton onClick={handleRerunClick}>
            <RefreshIcon className="w-5 h-5" /> Rerun Generation
          </ActionButton>
          <button
            onClick={onClose}
            type="button"
            className="px-6 py-2 font-semibold text-white bg-katje-primary rounded-md hover:bg-katje-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-katje-light-surface dark:focus:ring-offset-katje-dark-surface focus:ring-katje-primary"
          >
            Close
          </button>
        </footer>
      </div>
    </Dialog>
  );
};

export default ImageInfoDialog;