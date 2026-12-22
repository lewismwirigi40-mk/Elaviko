export interface WsServerEvent {
  type: string;
  payload: unknown;
  at: string;
}

export function connectWs(storeId?: string): WebSocket {
  const base = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:5688/ws";
  const url = storeId ? `${base}?storeId=${encodeURIComponent(storeId)}` : base;
  return new WebSocket(url);
}

export function isWsOpen(socket: WebSocket | null): boolean {
  return Boolean(socket && socket.readyState === WebSocket.OPEN);
}