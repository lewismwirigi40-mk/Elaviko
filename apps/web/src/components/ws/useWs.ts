"use client";

import { useEffect } from "react";
import { useWs, type WsEvent } from "./WsProvider";

export function useWsEvent(handler: (event: WsEvent) => void): void {
  const { subscribe } = useWs();
  useEffect(() => subscribe(handler), [subscribe, handler]);
}

export function useWsConnected(): boolean {
  const { connected } = useWs();
  return connected;
}