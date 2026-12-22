"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface WsEvent {
  type: string;
  payload: unknown;
  at: string;
}

interface WsContextValue {
  connected: boolean;
  lastEvent: WsEvent | null;
  send: (data: unknown) => void;
  subscribe: (handler: (event: WsEvent) => void) => () => void;
}

const WsContext = createContext<WsContextValue | null>(null);

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:5688/ws";

export function WsProvider({ storeId, children }: { storeId?: string | null; children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<WsEvent | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const handlersRef = useRef<Set<(event: WsEvent) => void>>(new Set());
  const reconnectRef = useRef<number | null>(null);

  const connect = useCallback(() => {
    if (typeof window === "undefined") return;
    const url = storeId ? `${WS_URL}?storeId=${encodeURIComponent(storeId)}` : WS_URL;

    try {
      const ws = new WebSocket(url);
      socketRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
      };

      ws.onmessage = (ev) => {
        try {
          const parsed = JSON.parse(String(ev.data)) as WsEvent;
          setLastEvent(parsed);
          for (const h of handlersRef.current) h(parsed);
        } catch {
          // ignore malformed
        }
      };

      ws.onclose = () => {
        setConnected(false);
        reconnectRef.current = window.setTimeout(connect, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      reconnectRef.current = window.setTimeout(connect, 5000);
    }
  }, [storeId]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectRef.current) window.clearTimeout(reconnectRef.current);
      socketRef.current?.close();
    };
  }, [connect]);

  const send = useCallback((data: unknown) => {
    const ws = socketRef.current;
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(data));
    }
  }, []);

  const subscribe = useCallback((handler: (event: WsEvent) => void) => {
    handlersRef.current.add(handler);
    return () => {
      handlersRef.current.delete(handler);
    };
  }, []);

  const value = useMemo(
    () => ({ connected, lastEvent, send, subscribe }),
    [connected, lastEvent, send, subscribe],
  );

  return <WsContext.Provider value={value}>{children}</WsContext.Provider>;
}

export function useWs(): WsContextValue {
  const ctx = useContext(WsContext);
  if (!ctx) throw new Error("useWs must be used inside WsProvider");
  return ctx;
}