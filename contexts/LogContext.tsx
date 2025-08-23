
import React from 'react';
import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { LogEntry, LogLevel } from '../types';

interface LogContextType {
  logs: LogEntry[];
  addLog: (level: LogLevel, title: string, details: string | object) => void;
  clearLogs: () => void;
  getLogsAsString: () => string;
}

const LogContext = createContext<LogContextType | undefined>(undefined);

export const LogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback((level: LogLevel, title: string, details: string | object) => {
    let processedDetails = details;
    if (details instanceof Error) {
      processedDetails = {
        name: details.name,
        message: details.message,
        stack: details.stack,
        ...details,
      };
    }

    const newEntry: LogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
      level,
      title,
      details: processedDetails,
    };
    setLogs(prevLogs => [newEntry, ...prevLogs]);
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  const getLogsAsString = useCallback(() => {
    return logs
      .map(log => {
        const detailsString = typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2);
        return `[${log.timestamp}] [${log.level}] ${log.title}\n${detailsString}\n\n`;
      })
      .reverse()
      .join('');
  }, [logs]);

  return (
    <LogContext.Provider value={{ logs, addLog, clearLogs, getLogsAsString }}>
      {children}
    </LogContext.Provider>
  );
};

export const useLog = (): LogContextType => {
  const context = useContext(LogContext);
  if (context === undefined) {
    throw new Error('useLog must be used within a LogProvider');
  }
  return context;
};