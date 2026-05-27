import { useState, useEffect, useTransition } from "react";
import { getInitialSettings } from "./toolsConfig";

export function useAppSettings() {
  const [appSettings, setAppSettings] = useState(() => {
    const settings: Record<string, any> = getInitialSettings();
    if (settings.matrixRain === undefined) settings.matrixRain = true;
    // Ensure darkMode has a default value
    if (settings.darkMode === undefined) settings.darkMode = false;
    return settings;
  });
  
  const [isPending, startTransition] = useTransition();

  // This effect synchronizes the dark mode with the DOM
  useEffect(() => {
    const root = window.document.documentElement;
    if (appSettings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [appSettings.darkMode]);

  useEffect(() => {
    let timeoutId: any;
    const handler = (e: CustomEvent) => {
      startTransition(() => {
        setAppSettings(e.detail);
      });
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        localStorage.setItem('revo_app_settings', JSON.stringify(e.detail));
      }, 300);
    };
    window.addEventListener('revo_cursor_update', handler as EventListener);
    return () => { window.removeEventListener('revo_cursor_update', handler as EventListener); clearTimeout(timeoutId); };
  }, []);

  return { appSettings, setAppSettings }; // Also return setAppSettings to allow modification
}