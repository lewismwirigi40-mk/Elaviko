"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua);
    setIsIos(ios);

    const dismissed = localStorage.getItem("elaviko_install_dismissed");
    if (dismissed) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    if (ios && !window.matchMedia("(display-mode: standalone)").matches) {
      setVisible(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const dismiss = () => {
    localStorage.setItem("elaviko_install_dismissed", "1");
    setVisible(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") {
      setVisible(false);
    }
    setDeferred(null);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-md animate-slide-up rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 shadow-soft sm:left-auto">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] font-bold">
          E
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-[var(--fg)]">Install Elaviko</p>
          {isIos && !deferred ? (
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Tap Share → Add to Home Screen to install this app on your iPhone.
            </p>
          ) : (
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Add Elaviko to your home screen for fast access and offline support.
            </p>
          )}
          <div className="mt-3 flex gap-2">
            {deferred && (
              <button
                type="button"
                onClick={install}
                className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--primary-fg)]"
              >
                Install
              </button>
            )}
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--fg-muted)]"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}