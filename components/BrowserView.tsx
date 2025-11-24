import React, { useState } from 'react';
import { ConnectionStatus } from '../types';

interface BrowserViewProps {
  status: ConnectionStatus;
  sendRaw: (data: string) => void;
  lastMessage: string;
}

const BrowserView: React.FC<BrowserViewProps> = ({ status, sendRaw, lastMessage }) => {
  const [url, setUrl] = useState('http://google.com');
  const [history, setHistory] = useState<string[]>([]);

  const handleGo = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (status !== ConnectionStatus.CONNECTED) return;
    
    // Simulate HTTP request over WS tunnel
    // Note: In a real raw TCP tunnel, we would construct a full HTTP frame.
    const path = url.replace(/https?:\/\/[^/]+/, '') || '/';
    const host = url.match(/https?:\/\/([^/]+)/)?.[1] || url;
    
    const request = `GET ${path} HTTP/1.1\r\nHost: ${host}\r\nUser-Agent: TunnelBrowser/1.0\r\nConnection: keep-alive\r\n\r\n`;
    
    sendRaw(request);
    setHistory(prev => [request, ...prev]);
  };

  if (status !== ConnectionStatus.CONNECTED) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-surface shadow-neu flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
        </div>
        <h2 className="text-xl font-bold text-slate-300">Tunnel Locked</h2>
        <p className="text-slate-500 mt-2 text-sm">Establish a WebSocket connection to browse securely through the tunnel.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background pb-20">
      {/* Browser Bar */}
      <div className="bg-surface p-3 shadow-md border-b border-slate-700 flex items-center gap-2">
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-full bg-danger"></div>
          <div className="w-3 h-3 rounded-full bg-warning"></div>
          <div className="w-3 h-3 rounded-full bg-success"></div>
        </div>
        <form onSubmit={handleGo} className="flex-1 flex gap-2 ml-2">
          <input 
            type="text" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 bg-black/30 text-slate-200 text-sm px-3 py-2 rounded-md outline-none focus:ring-1 focus:ring-primary"
            placeholder="http://..."
          />
          <button type="submit" className="bg-primary px-3 py-1 rounded-md text-white font-bold text-sm shadow-lg active:scale-95">
            GO
          </button>
        </form>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 relative">
        {/* Placeholder for iframe or content rendering */}
        <div className="w-full min-h-[50vh] bg-white rounded-lg shadow-neu text-black font-sans p-4 overflow-hidden relative">
           
           <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 animate-pulse"></div>
           
           <h1 className="text-2xl font-bold mb-4 border-b pb-2">Browser Output</h1>
           
           <div className="bg-slate-100 p-4 rounded text-xs font-mono whitespace-pre-wrap break-all border border-slate-300">
             {lastMessage ? lastMessage : "Waiting for response from tunnel..."}
           </div>

           <div className="mt-8">
             <h3 className="font-bold text-gray-500 uppercase text-xs mb-2">Request History</h3>
             {history.map((h, i) => (
               <div key={i} className="text-xs text-gray-400 font-mono mb-1 truncate border-l-2 border-gray-300 pl-2">
                 {h.substring(0, 50)}...
               </div>
             ))}
           </div>
        </div>

        <p className="text-center text-xs text-slate-500 mt-4">
          Note: This browser creates raw HTTP requests wrapped in WebSocket frames. 
          Responses are rendered as raw text above.
        </p>
      </div>
    </div>
  );
};

export default BrowserView;