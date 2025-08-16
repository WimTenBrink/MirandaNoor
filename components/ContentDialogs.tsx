

import React from 'react';
import Dialog from './Dialog';
import { DialogType } from '../types';

interface ContentDialogsProps {
  activeDialog: DialogType | null;
  onClose: () => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-6">
    <h3 className="mb-2 text-xl font-semibold text-katje-primary">{title}</h3>
    <div className="space-y-4 text-katje-light-text-secondary dark:text-katje-dark-text-secondary">{children}</div>
  </div>
);

const ContentDialogs: React.FC<ContentDialogsProps> = ({ activeDialog, onClose }) => {
  return (
    <>
      <Dialog isOpen={activeDialog === 'tos'} onClose={onClose} title="Terms of Service">
        <Section title="Introduction">
          <p>Welcome to Comic Maker. These Terms of Service govern your use of our application. By using Comic Maker, you agree to these terms.</p>
          <p>This service is provided by Katje (Knowledge And Technology Joyfully Engaged).</p>
        </Section>
        <Section title="API Key Usage">
          <p>Comic Maker requires a Google AI API key to function. You are responsible for generating and securing your own API key. Your key is stored exclusively in your browser's local storage and is never transmitted to our servers.</p>
          <p>All API calls are made directly from your browser to Google's AI services. You are responsible for any costs incurred from the use of your API key, as per Google's pricing policies.</p>
        </Section>
        <Section title="User Conduct">
          <p>You agree not to use Comic Maker for any unlawful purpose or to generate content that is hateful, harassing, or violates any person's rights. Katje is not responsible for the content you generate.</p>
        </Section>
        <Section title="Disclaimer">
          <p>This service is provided "as is" without any warranties. Katje does not guarantee the availability or accuracy of the service.</p>
        </Section>
      </Dialog>
      
      <Dialog isOpen={activeDialog === 'cookie'} onClose={onClose} title="Privacy & Cookie Policy">
        <Section title="What We Store">
          <p>Comic Maker is designed with your privacy in mind. We use your browser's `localStorage` for one specific purpose: to save your settings.</p>
          <p>This includes:</p>
           <ul className="list-disc list-inside">
            <li>Your Google AI API Key.</li>
            <li>Your preferred Gemini and Imagen models.</li>
            <li>Your theme preference (light/dark mode).</li>
            <li>Your last used prompt and comic generation settings (panels, text, ratio).</li>
          </ul>
          <p>This information stays on your computer. It is not sent to Katje or any other third party besides Google when you make an API request.</p>
        </Section>
        <Section title="What We Send">
          <p>When you generate a comic, the following information is sent directly from your browser to Google's servers:</p>
          <ul className="list-disc list-inside">
            <li>The prompt you write.</li>
            <li>The settings you've configured (model names, etc.).</li>
            <li>Your API Key for authentication with Google.</li>
          </ul>
          <p>We do not use traditional cookies for tracking or advertising. The application operates entirely within your browser, ensuring a private and secure creative experience.</p>
        </Section>
      </Dialog>

      <Dialog isOpen={activeDialog === 'manual'} onClose={onClose} title="Comic Maker User Manual">
        <Section title="Welcome to Comic Maker!">
            <p>This guide will walk you through everything you need to know to become an AI comic creator. Whether you're a seasoned artist or just have a funny idea, Comic Maker is your new creative partner.</p>
        </Section>
    
        <Section title="Getting Started: The 2-Minute Guide">
            <p>Up and running in three simple steps:</p>
            <ol className="list-decimal list-inside space-y-2">
                <li><strong>Get a Google AI API Key:</strong> This app uses Google's powerful AI. To get your free key, visit <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-katje-primary hover:underline">Google AI Studio</a>, sign in, and create a new API key. Copy it.</li>
                <li><strong>Set Your API Key:</strong> In Comic Maker, click the <strong>Settings</strong> icon (the gear ⚙️) in the top-right header. Paste your key into the first field and click "Save Settings". The app will remember your key in your browser.</li>
                <li><strong>Write a Prompt & Generate!:</strong> Type an idea for a comic in the large prompt box at the bottom (e.g., "a nervous robot on its first day of astronaut training"). Press <kbd>Enter</kbd> to bring it to life! Your generated comic will appear in the main gallery.</li>
            </ol>
        </Section>
    
        <Section title="The Creative Studio: A Detailed Look">
            <h4 className="font-semibold text-lg">The Left Sidebar (Your Control Panel)</h4>
            <p>This is where you fine-tune your comic's appearance and narrative.</p>
            <ul className="list-disc list-inside space-y-3">
                <li><strong>Genre:</strong> Choose a narrative style like 'Sci-Fi', 'Horror', or 'Wholesome' to guide the story's tone.</li>
                <li><strong>Panels:</strong> Select 1, 2, 3, or 4 panels. The AI will lay them out appropriately (e.g., a 2x2 grid for 4 panels).</li>
                <li><strong>Text:</strong> Decide if you want Speech Bubbles, a Bottom Caption, a Title, or no text at all. 'Auto' lets the AI decide what fits best.</li>
                <li><strong>Ratio:</strong> Select an aspect ratio, like '16:9' for a wide scene or '1:1' for a square panel. 'Auto' lets the AI choose the best fit.</li>
                <li><strong>Images:</strong> Generate 1 to 4 comic variations at once. This is great for exploring different artistic interpretations of your prompt.</li>
                <li><strong>Style:</strong> Click this to open a dialog where you can select and combine dozens of artistic and photographic styles, from 'Anime' and 'Photorealistic' to 'Neon Lighting'.</li>
            </ul>
            
            <h4 className="font-semibold text-lg mt-4">The Center Stage (Your Gallery)</h4>
            <p>Your generated comics appear here. New creations are added to the top.</p>
            <ul className="list-disc list-inside space-y-2">
                <li>Hover over an image to reveal action buttons.</li>
                <li><strong>Trash Can <span aria-hidden="true">🗑️</span>:</strong> Deletes the comic from your gallery.</li>
                <li><strong>Download <span aria-hidden="true">💾</span>:</strong> Saves the image to your computer.</li>
                <li><strong>Zoom <span aria-hidden="true">🔍</span>:</strong> Views a large version of the comic. Click anywhere to close.</li>
                <li>The prompt used for generation is shown at the bottom of each image card.</li>
            </ul>
    
            <h4 className="font-semibold text-lg mt-4">The Right Sidebar (Action & Help)</h4>
            <p>This panel is for generation and guidance.</p>
            <ul className="list-disc list-inside space-y-2">
                <li><strong>Generate Comic:</strong> The big purple button starts the creation process.</li>
                <li><strong>Drawing Artwork:</strong> Click the whimsical drawing for an alternative way to generate.</li>
                <li><strong>Contextual Help:</strong> Hover your mouse over any button or option in the app. A helpful description will appear here, guiding you without getting in your way.</li>
            </ul>
    
            <h4 className="font-semibold text-lg mt-4">The Prompt Box (Your Canvas)</h4>
            <p>This is where your ideas take form. Remember: press <kbd>Enter</kbd> to generate immediately, or <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to add a new line for longer prompts.</p>
        </Section>
    
        <Section title="Advanced Tools & Features">
             <h4 className="font-semibold text-lg">Creative Boosters</h4>
             <p>Stuck for an idea? These tools in the left sidebar are your creative spark.</p>
             <ul className="list-disc list-inside space-y-2">
                <li><strong>Inspire Me! <span aria-hidden="true">💡</span>:</strong> Generates a list of fresh comic ideas. Click any idea to instantly load it into your prompt box.</li>
                <li><strong>Enhance Prompt <span aria-hidden="true">✨</span>:</strong> Have a basic idea? This uses AI to rewrite it into a more detailed and descriptive prompt.</li>
                <li><strong>Randomize All! <span aria-hidden="true">🎲</span>:</strong> Feeling adventurous? This generates a new prompt AND randomizes all settings for a truly unexpected result.</li>
             </ul>
             
             <h4 className="font-semibold text-lg mt-4">Session Management</h4>
             <p>Save your workflow—prompt and all settings—to a file and load it back later. Your API key is never saved in these files.</p>
             <ul className="list-disc list-inside space-y-2">
                <li><strong>Save Session <span aria-hidden="true">💾</span>:</strong> Click the Save icon in the header to download a `.json` file of your current setup.</li>
                <li><strong>Load Session <span aria-hidden="true">📂</span>:</strong> Click the Upload icon in the header to load a previously saved session file and restore your settings.</li>
             </ul>
             
             <h4 className="font-semibold text-lg mt-4">The Header Bar (App Utilities)</h4>
             <p>The icons in the top-right provide quick access to app-wide functions:</p>
             <ul className="list-disc list-inside space-y-2">
                <li><strong>Theme <span aria-hidden="true">☀️/🌙</span>:</strong> Toggle between light and dark modes.</li>
                <li><strong>Settings <span aria-hidden="true">⚙️</span>:</strong> Configure your API key and preferred AI models.</li>
                <li><strong>Console <span aria-hidden="true">💻</span>:</strong> View detailed logs of AI requests and responses, useful for troubleshooting.</li>
                <li><strong>How to Use <span aria-hidden="true">❓</span>:</strong> Opens this user manual.</li>
                <li><strong>About <span aria-hidden="true">ℹ️</span>:</strong> Learn more about the Comic Maker application and its creators.</li>
                <li><strong>Terms/Privacy <span aria-hidden="true">📄/🍪</span>:</strong> Read the Terms of Service and Privacy Policy.</li>
             </ul>
        </Section>
        
        <Section title="Important Notes">
            <ul className="list-disc list-inside space-y-3">
                <li><strong>Political Content:</strong> If the app detects names of political figures or recent political events in your prompt, it will automatically override your genre and style settings to create a satirical political cartoon.</li>
                <li><strong>Audio Feedback:</strong> The app plays a pleasant sound when a comic is finished, and a different, jarring sound if an error occurs.</li>
                <li className="text-amber-600 dark:text-amber-400 bg-amber-500/10 p-3 rounded-lg"><strong>Warning:</strong> The gallery is for your current session only. Remember to download any comics you wish to keep before refreshing or closing the page!</li>
            </ul>
        </Section>
    </Dialog>
    </>
  );
};

export default ContentDialogs;