import React from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "./ui";
import { Check } from "lucide-react";

export function MobileLangMenu({ showLangMenu, setShowLangMenu, language, setLanguage, isLight, tr }: any) {
  return (
    <Drawer open={showLangMenu} onOpenChange={setShowLangMenu}>
      <DrawerContent className={`${isLight ? 'bg-white border-gray-200 text-gray-900' : 'bg-[#16161A] border-white/10 text-white'} outline-none z-[100]`} dir="rtl">
        <DrawerHeader className="text-right px-6 pt-4 pb-2 pointer-events-none">
          <DrawerTitle className="text-xl font-black mb-1">{tr('لغة العرض')}</DrawerTitle>
          <DrawerDescription className={`${isLight ? 'text-gray-600' : 'text-gray-300'} text-sm mb-4`}>{tr('اختر لغة واجهة النظام')}</DrawerDescription>
        </DrawerHeader>
        <div className="px-6 pb-12 grid grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {[
            { id: 'ar', icon: '🇸🇦', label: tr('العربية') },
            { id: 'en', icon: '🇺🇸', label: tr('الإنجليزية') },
            { id: 'es', icon: '🇪🇸', label: tr('الإسبانية') },
            { id: 'fr', icon: '🇫🇷', label: tr('الفرنسية') },
            { id: 'zh', icon: '🇨🇳', label: tr('الصينية') },
            { id: 'hi', icon: '🇮🇳', label: tr('الهندية') },
            { id: 'pt', icon: '🇵🇹', label: tr('البرتغالية') },
            { id: 'ru', icon: '🇷🇺', label: tr('الروسية') },
            { id: 'id', icon: '🇮🇩', label: tr('الإندونيسية') },
            { id: 'de', icon: '🇩🇪', label: tr('الألمانية') },
            { id: 'ja', icon: '🇯🇵', label: tr('اليابانية') },
            { id: 'ko', icon: '🇰🇷', label: tr('الكورية') }
          ].map(lng => (
            <button key={lng.id} onClick={() => { setLanguage?.(lng.id); setShowLangMenu(false); }} className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all active:scale-95 outline-none ${language === lng.id ? (isLight ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm' : 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.15)]') : (isLight ? 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10')}`}>
              <span className="text-xl leading-none drop-shadow-sm">{lng.icon}</span>
              <span className="flex-1 text-right text-sm font-bold truncate">{lng.label}</span>
              {language === lng.id && <Check size={18} strokeWidth={3} className="shrink-0" />}
            </button>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
