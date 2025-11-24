import React, { useState, useEffect } from 'react';
import { ServerProfile, ConnectionStatus } from '../types';

interface ServerFormProps {
  status: ConnectionStatus;
  onConnect: (profile: ServerProfile) => void;
  onDisconnect: () => void;
}

const DEFAULT_PAYLOAD = `GET / HTTP/1.1[crlf]Host: [host][crlf]Upgrade: websocket[crlf]Connection: Upgrade[crlf][crlf]`;

const ServerForm: React.FC<ServerFormProps> = ({ status, onConnect, onDisconnect }) => {
  const [profile, setProfile] = useState<ServerProfile>({
    id: 'default',
    name: 'Default Profile',
    host: 'echo.websocket.org',
    port: '443',
    username: '',
    password: '',
    payload: DEFAULT_PAYLOAD
  });

  const [savedProfiles, setSavedProfiles] = useState<ServerProfile[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('vpn_profiles');
    if (saved) {
      setSavedProfiles(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    const newProfile = { ...profile, id: crypto.randomUUID() };
    const updated = [...savedProfiles, newProfile];
    setSavedProfiles(updated);
    localStorage.setItem('vpn_profiles', JSON.stringify(updated));
    alert('Profile Saved!');
  };

  const loadProfile = (p: ServerProfile) => {
    setProfile(p);
  };

  const deleteProfile = (id: string) => {
    const updated = savedProfiles.filter(p => p.id !== id);
    setSavedProfiles(updated);
    localStorage.setItem('vpn_profiles', JSON.stringify(updated));
  };

  const isConnected = status === ConnectionStatus.CONNECTED;
  const isConnecting = status === ConnectionStatus.CONNECTING;

  return (
    <div className="flex flex-col gap-4 p-4 pb-24">
      {/* Profile Selector */}
      {savedProfiles.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {savedProfiles.map(p => (
            <div key={p.id} className="flex-shrink-0 bg-surface rounded-lg p-2 flex items-center gap-2 shadow-neu">
              <span 
                onClick={() => loadProfile(p)}
                className="text-xs font-bold text-primary cursor-pointer hover:text-white"
              >
                {p.name}
              </span>
              <button 
                onClick={() => deleteProfile(p.id)}
                className="text-danger text-xs px-1 hover:bg-black/20 rounded"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Connection Card */}
      <div className="bg-surface rounded-xl p-4 shadow-neu border border-slate-700/50">
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="col-span-2">
            <label className="text-xs text-slate-400 font-semibold ml-1">HOST / IP</label>
            <input 
              type="text" 
              value={profile.host}
              onChange={(e) => setProfile({...profile, host: e.target.value})}
              className="w-full bg-background text-slate-200 p-3 rounded-lg shadow-neu-pressed outline-none focus:ring-1 focus:ring-primary border-none"
              placeholder="127.0.0.1"
              disabled={isConnected}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-semibold ml-1">PORT</label>
            <input 
              type="number" 
              value={profile.port}
              onChange={(e) => setProfile({...profile, port: e.target.value})}
              className="w-full bg-background text-slate-200 p-3 rounded-lg shadow-neu-pressed outline-none focus:ring-1 focus:ring-primary border-none"
              placeholder="443"
              disabled={isConnected}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs text-slate-400 font-semibold ml-1">USER (Optional)</label>
            <input 
              type="text" 
              value={profile.username}
              onChange={(e) => setProfile({...profile, username: e.target.value})}
              className="w-full bg-background text-slate-200 p-3 rounded-lg shadow-neu-pressed outline-none border-none text-sm"
              placeholder="Username"
              disabled={isConnected}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-semibold ml-1">PASS (Optional)</label>
            <input 
              type="password" 
              value={profile.password}
              onChange={(e) => setProfile({...profile, password: e.target.value})}
              className="w-full bg-background text-slate-200 p-3 rounded-lg shadow-neu-pressed outline-none border-none text-sm"
              placeholder="••••••"
              disabled={isConnected}
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="text-xs text-slate-400 font-semibold ml-1">PAYLOAD</label>
          <textarea 
            value={profile.payload}
            onChange={(e) => setProfile({...profile, payload: e.target.value})}
            className="w-full h-24 bg-background text-accent font-mono text-xs p-3 rounded-lg shadow-neu-pressed outline-none border-none resize-none"
            placeholder="GET / HTTP/1.1[crlf]..."
            disabled={isConnected}
          />
        </div>

        <div className="flex gap-4 items-center">
           {!isConnected && !isConnecting ? (
             <button 
               onClick={() => onConnect(profile)}
               className="flex-1 bg-primary text-white font-bold py-3 rounded-lg shadow-lg active:scale-95 transition-transform uppercase tracking-wider"
             >
               Start Tunnel
             </button>
           ) : (
             <button 
               onClick={onDisconnect}
               className="flex-1 bg-danger text-white font-bold py-3 rounded-lg shadow-lg active:scale-95 transition-transform uppercase tracking-wider"
             >
               Stop Tunnel
             </button>
           )}
           
           {!isConnected && (
             <button 
               onClick={handleSave}
               className="px-4 py-3 bg-surface text-slate-400 font-bold rounded-lg shadow-neu active:shadow-neu-pressed transition-all"
             >
               Save
             </button>
           )}
        </div>
      </div>
    </div>
  );
};

export default ServerForm;