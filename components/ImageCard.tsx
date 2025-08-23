

import React from 'react';
import { GeneratedImage, AspectRatio } from '../types';
import { DownloadIcon, TrashIcon, ZoomInIcon, InfoIcon } from './icons/Icons';
import TooltipWrapper from './TooltipWrapper';

interface ImageCardProps {
  image: GeneratedImage;
  onDelete: (id: string) => void;
  onZoom: (image: GeneratedImage) => void;
  onShowInfo: (image: GeneratedImage) => void;
  onDownload: (id: string) => void;
}

const getAspectRatioClass = (ratio: AspectRatio) => {
    const mapping: Record<AspectRatio, string> = {
        '1:1': 'aspect-square',
        '4:3': 'aspect-[4/3]',
        '3:4': 'aspect-[3/4]',
        '16:9': 'aspect-video',
        '9:16': 'aspect-[9/16]',
    };
    return mapping[ratio] || 'aspect-square';
}

const ActionButton: React.FC<{ onClick: () => void; 'aria-label': string; className: string; children: React.ReactNode; }> = (props) => (
    <button
        onClick={props.onClick}
        aria-label={props['aria-label']}
        className={`absolute p-2 text-white rounded-full transition-all duration-200 hover:bg-black/50 focus:outline-none focus:ring-2 focus:ring-white ${props.className}`}
        style={{ textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}
    >
        {props.children}
    </button>
);


const ImageCard: React.FC<ImageCardProps> = ({ image, onDelete, onZoom, onShowInfo, onDownload }) => {

  return (
    <div className="relative group bg-katje-light-surface dark:bg-katje-dark-surface rounded-lg overflow-hidden shadow-lg animate-fade-in w-full flex-shrink-0">
        <div className={getAspectRatioClass(image.aspectRatio)}>
            <img
                src={`data:image/png;base64,${image.base64}`}
                alt={image.prompt}
                className="w-full h-full object-contain bg-gray-100 dark:bg-gray-800"
            />
        </div>
      {/* Overlay for buttons and gradient */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors duration-300">
        {/* Container for buttons that fades in */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 w-full h-full relative">
          <TooltipWrapper title="Delete Image" description="Permanently remove this comic from your gallery.">
            <ActionButton
              onClick={() => onDelete(image.id)}
              className="top-2 left-2"
              aria-label="Delete Image"
            >
              <TrashIcon className="w-5 h-5" />
            </ActionButton>
          </TooltipWrapper>

          <TooltipWrapper title="Download Image" description="Save this comic as a PNG file to your computer.">
            <ActionButton
              onClick={() => onDownload(image.id)}
              className="top-2 right-2"
              aria-label="Download Image"
            >
              <DownloadIcon className="w-5 h-5" />
              {image.isDownloaded && (
                 <div className="absolute top-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-katje-dark-surface rounded-full"></div>
              )}
            </ActionButton>
          </TooltipWrapper>

          <TooltipWrapper title="Zoom Image" description="View a larger version of this comic. Click anywhere to close.">
            <ActionButton
              onClick={() => onZoom(image)}
              className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-100 hover:scale-110"
              aria-label="Zoom Image"
            >
              <ZoomInIcon className="w-8 h-8" />
            </ActionButton>
          </TooltipWrapper>

           <TooltipWrapper title="View Prompt" description="Show the prompt and options used to generate this image.">
                <ActionButton
                onClick={() => onShowInfo(image)}
                className="bottom-2 left-1/2 -translate-x-1/2"
                aria-label="Show image info"
                >
                <InfoIcon className="w-5 h-5" />
                </ActionButton>
           </TooltipWrapper>
        </div>
      </div>
      
      {/* Prompt text */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent pointer-events-none">
        <p className="text-xs text-white truncate transition-all group-hover:whitespace-normal group-hover:max-h-24" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9)' }}>
          {image.prompt}
        </p>
      </div>
    </div>
  );
};

export default ImageCard;