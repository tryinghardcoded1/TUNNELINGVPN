import { useState, useRef, useCallback, useEffect } from 'react';
import { ConnectionStatus, LogEntry, ServerProfile } from '../types';
import { parsePayload } from '../utils/payloadParser';

export const useWebSocketTunnel = () => {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [lastMessage, setLastMessage] = useState<string>('');
  
  const socketRef = useRef<WebSocket | null>(null);

  const addLog = useCallback((type: LogEntry['type'], message: string) => {
    setLogs(prev => [...prev.slice(-99), {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      type,
      message
    }]);
  }, []);

  const connect = useCallback((profile: ServerProfile) => {
    if (socketRef.current) {
      socketRef.current.close();
    }

    setStatus(ConnectionStatus.CONNECTING);
    addLog('info', `Resolving host ${profile.host}...`);

    try {
      // Determine protocol
      const protocol = profile.port === '443' ? 'wss' : 'ws';
      const url = `${protocol}://${profile.host}:${profile.port}`;

      addLog('info', `Connecting to ${url}...`);
      
      const ws = new WebSocket(url);
      socketRef.current = ws;

      ws.onopen = () => {
        setStatus(ConnectionStatus.CONNECTED);
        addLog('info', '<strong>Connection Established</strong>');
        addLog('info', 'Tunnel Intercept Initialized.');

        // Send Payload Handshake immediately upon open
        if (profile.payload) {
          addLog('info', 'Parsing payload...');
          const chunks = parsePayload(
            profile.payload, 
            profile.host, 
            profile.port, 
            profile.username, 
            profile.password
          );
          
          chunks.forEach((chunk, i) => {
            addLog('tx', `Sending Payload Chunk ${i + 1}`);
            ws.send(chunk);
          });
        }
      };

      ws.onmessage = (event) => {
        const msg = event.data.toString();
        setLastMessage(msg);
        // Truncate long messages for log
        const displayMsg = msg.length > 100 ? msg.substring(0, 100) + '...' : msg;
        addLog('rx', displayMsg);
      };

      ws.onerror = () => {
        setStatus(ConnectionStatus.ERROR);
        addLog('error', 'Socket encountered an error.');
      };

      ws.onclose = (event) => {
        setStatus(ConnectionStatus.DISCONNECTED);
        addLog('info', `Disconnected. Code: ${event.code}`);
        socketRef.current = null;
      };

    } catch (e: any) {
      setStatus(ConnectionStatus.ERROR);
      addLog('error', `Initialization failed: ${e.message}`);
    }
  }, [addLog]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      addLog('info', 'User initiated disconnect.');
      socketRef.current.close();
    }
  }, [addLog]);

  const sendRaw = useCallback((data: string) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(data);
      addLog('tx', data);
    } else {
      addLog('error', 'Cannot send: Tunnel not open.');
    }
  }, [addLog]);

  return {
    status,
    logs,
    connect,
    disconnect,
    sendRaw,
    lastMessage
  };
};