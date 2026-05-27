import React from 'react';
import { useLanguage } from '../pages/index/hooks/useLanguage';
import { getTranslator } from '../pages/index/utils/translator';
import { Heart } from 'lucide-react';

export default function Footer() {
  const { language } = useLanguage();
  const t = getTranslator(language);

  // Since the markdown files are in the public directory after build,
  // we can link to them directly.
  return (
    <footer className="w-full mt-12 mb-8 text-center text-gray-500 dark:text-gray-400 text-sm" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <p className="flex items-center justify-center gap-1.5">
        {t('Crafted by Revo Team')} <Heart size={14} className="text-red-500" />
      </p>
    </footer>
  );
}
