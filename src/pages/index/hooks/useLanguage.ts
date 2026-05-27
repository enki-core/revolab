import { useState, useEffect } from "react";

export function useLanguage() {
  const [language, setLanguage] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('revo_language') || 'ar';
    return 'ar';
  });

  useEffect(() => { 
    if (typeof window !== 'undefined') {
      localStorage.setItem('revo_language', language); 
      // تحديث سمات الصفحة الأساسية للتوافق مع الاتجاه واللغة
      document.documentElement.lang = language;
      document.documentElement.dir = (language === 'ar') ? 'rtl' : 'ltr';
    }
  }, [language]);

  return { language, setLanguage };
}