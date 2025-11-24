/**
 * Parses a raw payload string into sendable chunks.
 * Replaces placeholders [crlf], [lf], [host], etc.
 */
export const parsePayload = (
  rawPayload: string,
  host: string,
  port: string,
  user?: string,
  pass?: string
): string[] => {
  if (!rawPayload) return [];

  let processed = rawPayload;

  // Replace standard placeholders
  const targetHost = `${host}:${port}`;
  
  processed = processed.replace(/\[host\]/gi, targetHost);
  processed = processed.replace(/\[host_port\]/gi, targetHost);
  processed = processed.replace(/\[ip\]/gi, host);
  processed = processed.replace(/\[port\]/gi, port);
  
  // Credentials
  if (user) processed = processed.replace(/\[user\]/gi, user);
  if (pass) processed = processed.replace(/\[pass\]/gi, pass);
  if (user && pass) {
    const auth = btoa(`${user}:${pass}`);
    processed = processed.replace(/\[auth\]/gi, `Basic ${auth}`);
  }

  // Line breaks
  processed = processed.replace(/\[crlf\]/gi, '\r\n');
  processed = processed.replace(/\[lf\]/gi, '\n');
  processed = processed.replace(/\\r/gi, '\r');
  processed = processed.replace(/\\n/gi, '\n');

  // Split logic
  if (processed.includes('[split]')) {
    return processed.split('[split]');
  }

  return [processed];
};

export const formatTime = (ts: number): string => {
  return new Date(ts).toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });
};