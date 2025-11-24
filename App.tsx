import React, { useState } from 'react';
import ServerForm from './components/ServerForm';
import TunnelConsole from './components/TunnelConsole';
import BrowserView from './components/BrowserView';
import { useWebSocketTunnel } from './hooks/useWebSocketTunnel';
import { ConnectionStatus } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'console' | 'browser'>('home');
  const { status, logs, connect, disconnect, sendRaw, lastMessage } = useWebSocketTunnel();

  const getStatusColor = () => {
    switch (status) {
      case ConnectionStatus.CONNECTED: return 'bg-success shadow-[0_0_10px_#10b981]';
      case ConnectionStatus.CONNECTING: return 'bg-warning animate-pulse';
      case ConnectionStatus.ERROR: return 'bg-danger';
      default: return 'bg-slate-600';
    }
  };

  return (
    <div className="min-h-screen bg-background text-slate-200 font-sans flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden">
      
      {/* Header */}
      <header className="p-4 flex items-center justify-between bg-surface/50 backdrop-blur-md sticky top-0 z-10 border-b border-slate-800">
        <div className="flex items-center gap-3">
           <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg">
             <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
           </div>
           <div>
             <h1 className="font-bold text-lg leading-tight tracking-tight">TunnelBrowse</h1>
             <p className="text-[10px] text-slate-400 uppercase tracking-widest">WebSocket VPN</p>
           </div>
        </div>
        <div className="flex items-center gap-2 bg-black/20 px-3 py-1 rounded-full border border-slate-700">
          <div className={`w-2 h-2 rounded-full transition-all duration-500 ${getStatusColor()}`}></div>
          <span className="text-xs font-bold text-slate-400">{status}</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative">
        {activeTab === 'home' && (
          <ServerForm 
            status={status} 
            onConnect={(p) => {
              connect(p);
              setActiveTab('console');
            }} 
            onDisconnect={disconnect}
          />
        )}
        {activeTab === 'console' && <TunnelConsole logs={logs} />}
        {activeTab === 'browser' && (
          <BrowserView 
            status={status} 
            sendRaw={sendRaw}
            lastMessage={lastMessage}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full max-w-md bg-surface/90 backdrop-blur-lg border-t border-slate-700 flex justify-around items-center p-2 pb-5 z-20">
        <button 
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center p-2 rounded-lg transition-all ${activeTab === 'home' ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
          <span className="text-[10px] font-bold">CONFIG</span>
        </button>

        <button 
          onClick={() => setActiveTab('console')}
          className={`flex flex-col items-center p-2 rounded-lg transition-all ${activeTab === 'console' ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
        >
           <div className="relative">
             <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
             {status === ConnectionStatus.CONNECTED && (
               <span className="absolute -top-1 -right-1 flex h-2 w-2">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
               </span>
             )}
           </div>
          <span className="text-[10px] font-bold">LOGS</span>
        </button>

        <button 
          onClick={() => setActiveTab('browser')}
          className={`flex flex-col items-center p-2 rounded-lg transition-all ${activeTab === 'browser' ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
          <span className="text-[10px] font-bold">BROWSER</span>
        </button>
      </nav>
    </div>
  );
};

export default App;