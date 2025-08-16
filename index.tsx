
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { SettingsProvider } from './contexts/SettingsContext';
import { LogProvider } from './contexts/LogContext';
import { TooltipProvider } from './contexts/TooltipContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <SettingsProvider>
      <LogProvider>
        <TooltipProvider>
          <App />
        </TooltipProvider>
      </LogProvider>
    </SettingsProvider>
  </React.StrictMode>
);