import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { formatTime } from '../utils/payloadParser';

interface TunnelConsoleProps {
  logs: LogEntry[];
}

const TunnelConsole: React.FC<TunnelConsoleProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'error': return 'text-danger';
      case 'tx': return 'text-accent';
      case 'rx': return 'text-success';
      default: return 'text-slate-300';
    }
  };

  return (
    <div className="h-full flex flex-col p-4 pb-20">
      <div className="flex-1 bg-black/40 rounded-xl p-4 font-mono text-xs overflow-y-auto shadow-neu-pressed border border-slate-800">
        {logs.length === 0 && (
          <div className="text-slate-600 text-center mt-10 italic">
            Ready to connect...
          </div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="mb-1 break-all">
            <span className="text-slate-500 mr-2">[{formatTime(log.timestamp)}]</span>
            <span 
              className={`${getColor(log.type)}`} 
              dangerouslySetInnerHTML={{ __html: log.message }} 
            />
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default TunnelConsole;