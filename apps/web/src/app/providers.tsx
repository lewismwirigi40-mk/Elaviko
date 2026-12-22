"use client";

import { useEffect } from "react";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { registerServiceWorker } from "@/lib/sw-register";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    void registerServiceWorker();
  }, []);

  return (
    <ThemeProvider>
      <I18nProvider>
        <ServiceWorkerRegister />
        {children}
      </I18nProvider>
    </ThemeProvider>
  );
}