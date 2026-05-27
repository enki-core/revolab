import { useState, useEffect, useCallback } from "react";
import { getCookie, setCookie } from "../shared/utils";

export function useCookieConsent(activeCategory: string) {
  const [cookieConsent, setCookieConsent] = useState<boolean>(true);
  const [secondsLeft, setSecondsLeft] = useState<number>(5);

  const acceptCookies = useCallback(() => {
    setCookie('revo_cookie_consent', 'true', 365);
    setCookie('revo_active_tab', activeCategory, 30);
    setCookieConsent(true);
  }, [activeCategory]);

  useEffect(() => {
    if (!getCookie('revo_cookie_consent')) {
      setCookieConsent(false);
      
      const interval = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 0) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, []);

  return { cookieConsent, acceptCookies, secondsLeft };
}