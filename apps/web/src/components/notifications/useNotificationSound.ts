"use client";

import { useCallback, useEffect, useRef } from "react";
import { useWs, type WsEvent } from "@/components/ws/WsProvider";
import { playNotificationSound, primeNotificationSound } from "@/lib/sound";

/**
 * Subscribes to real-time WS notification events and plays notification.mp3.
 * Primes audio on first user interaction so mobile browsers allow playback.
 */
export function useNotificationSound(onNotification?: (event: WsEvent) => void) {
  const { subscribe } = useWs();
  const cbRef = useRef(onNotification);
  cbRef.current = onNotification;

  useEffect(() => {
    primeNotificationSound();
    const unlock = () => {
      primeNotificationSound();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const handle = useCallback(
    (event: WsEvent) => {
      if (event.type === "notification" || event.type === "broadcast") {
        playNotificationSound();
        if (cbRef.current) cbRef.current(event);
      }
    },
    [],
  );

  useEffect(() => {
    return subscribe(handle);
  }, [subscribe, handle]);
}