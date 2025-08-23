import React, { useState } from 'react';
import Dialog from './Dialog';
import { useLog } from '../contexts/LogContext';
import { LogEntry, LogLevel } from '../types';
import { ChevronDownIcon, CopyIcon, SaveIcon, ClearIcon } from './icons/Icons';

interface ConsoleDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'ALL' | LogLevel;

const LogEntryItem: React.FC<{ log: LogEntry }> = ({ log }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = () => {
    const detailsString = typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2);
    const textToCopy = `[${log.timestamp}] [${log.level}] ${log.title}\n\n${detailsString}`;
    navigator.clipboard.writeText(textToCopy);
  };
  
  const levelColor = {
      [LogLevel.INFO]: 'text-blue-500 dark:text-blue-400',
      [LogLevel.WARN]: 'text-yellow-500 dark:text-yellow-400',
      [LogLevel.ERROR]: 'text-red-500 dark:text-red-400',
      [LogLevel.GEMINI]: 'text-green-500 dark:text-green-400',
      [LogLevel.IMAGEN]: 'text-purple-500 dark:text-purple-400',
  }[log.level];

  return (
    <div className="border-b border-katje-light-border dark:border-katje-dark-border">
      <div className="flex items-center justify-between p-3 gap-2">
        <div
          className="flex items-center gap-3 flex-grow cursor-pointer min-w-0"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <span className={`font-mono text-xs font-bold flex-shrink-0 ${levelColor}`}>{log.level}</span>
          <span className="font-semibold text-katje-light-text-primary dark:text-katje-dark-text-primary truncate" title={log.title}>{log.title}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs text-katje-light-text-secondary dark:text-katje-dark-text-secondary font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
          <button onClick={handleCopy} className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10" aria-label="Copy log entry" title="Copy Log Entry">
            <CopyIcon className="w-4 h-4" />
          </button>
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10" aria-label={isExpanded ? "Collapse details" : "Expand details"} title={isExpanded ? "Collapse" : "Expand"}>
            <ChevronDownIcon className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
      {isExpanded && (
        <div className="px-4 pb-4 bg-katje-light-bg dark:bg-katje-dark-bg">
            <pre className="w-full p-3 text-xs text-white bg-gray-800 dark:bg-black rounded-md whitespace-pre-wrap break-all">
                {typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2)}
            </pre>
        </div>
      )}
    </div>
  );
};


const ConsoleDialog: React.FC<ConsoleDialogProps> = ({ isOpen, onClose }) => {
  const { logs, clearLogs, getLogsAsString } = useLog();
  const [activeTab, setActiveTab] = useState<Tab>('ALL');
  
  const tabs: Tab[] = ['ALL', LogLevel.ERROR, LogLevel.WARN, LogLevel.INFO, LogLevel.GEMINI, LogLevel.IMAGEN];

  const filteredLogs = logs.filter(log => activeTab === 'ALL' || log.level === activeTab);

  const handleSave = () => {
    const blob = new Blob([getLogsAsString()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comic-maker-log-${new Date().toISOString()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const TabButton: React.FC<{ tab: Tab }> = ({ tab }) => (
    <button
        onClick={() => setActiveTab(tab)}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === tab 
            ? 'bg-katje-light-surface dark:bg-katje-dark-surface text-katje-primary border-b-2 border-katje-primary' 
            : 'text-katje-light-text-secondary dark:text-katje-dark-text-secondary hover:bg-black/5 dark:hover:bg-white/5'
        }`}
    >
        {tab}
    </button>
  );

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Console Log">
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between border-b border-katje-light-border dark:border-katje-dark-border">
          <div className="flex space-x-1">
            {tabs.map(tab => <TabButton key={tab} tab={tab} />)}
          </div>
          <div className="flex items-center gap-2 pr-4">
            <button onClick={handleSave} className="p-2 rounded-full hover:bg-katje-light-border dark:hover:bg-katje-dark-border" title="Save Log"><SaveIcon className="w-5 h-5" /></button>
            <button onClick={clearLogs} className="p-2 rounded-full hover:bg-katje-light-border dark:hover:bg-katje-dark-border" title="Clear Log"><ClearIcon className="w-5 h-5 text-red-500 dark:text-red-400" /></button>
          </div>
        </div>
        <div className="flex-grow overflow-y-auto">
          {filteredLogs.length > 0 ? (
            filteredLogs.map(log => <LogEntryItem key={log.id} log={log} />)
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-katje-light-text-secondary dark:text-katje-dark-text-secondary">No logs for this category.</p>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export default ConsoleDialog;