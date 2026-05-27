import React, { useState } from "react";
import { Settings, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/pages/index/components/ui";
import { SleekTooltip } from "../components/SleekTooltip";
import { SettingsContent } from "../components/SettingsContent";
import { getTranslator } from "../utils/translator";

export default function MobileSettingsMenu({ appSettings = {}, language = 'ar' }: { appSettings?: any, language?: string }) {
  const isLight = appSettings.theme === 'light';
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<'main' | 'cursor' | 'bg' | 'matrix'>('main');
  const tr = getTranslator(language);

  const updateSettings = (newSettings: any) => {
    window.dispatchEvent(new CustomEvent('revo_cursor_update', { detail: { ...appSettings, ...newSettings } }));
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) setTimeout(() => setView('main'), 100);
  };

  return (
    <>
      <SleekTooltip text={tr("تخصيص النظام", "System Customization", "Personalización")} isLight={isLight}>
        <button onClick={() => setIsOpen(true)} className={`mobile-glass-card !p-3 !aspect-square !rounded-[calc(var(--global-radius)*0.5)] shadow-[0_0_20px_rgba(239,68,68,0.25)] active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-4 ${isLight ? 'focus-visible:ring-offset-[#f3f4f6]' : 'focus-visible:ring-offset-[#050507]'}`}>
          <Settings size={22} strokeWidth={1.5} className={`animate-[spin_4s_linear_infinite] ${isLight ? 'text-red-600' : 'text-red-400'}`} />
        </button>
      </SleekTooltip>

      <Drawer open={isOpen} onOpenChange={handleOpenChange}>
        <DrawerContent className={`${isLight ? 'bg-white border-gray-200 text-gray-900' : 'bg-[#16161A] border-white/10 text-white'} outline-none max-h-[85vh]`} dir="rtl">
          <button onClick={() => handleOpenChange(false)} className={`absolute top-6 left-6 z-10 p-2 rounded-[calc(var(--global-radius)*0.5)] ${isLight ? 'bg-black/5 hover:bg-black/10' : 'bg-white/5 hover:bg-white/10'} transition-all active:scale-95`}>
            <X size={20} className={isLight ? 'text-gray-600' : 'text-gray-400'} />
          </button>

          <DrawerHeader className="text-right px-6 pt-4 pb-2">
            <DrawerTitle className="text-xl font-black mb-1">
              {view === 'main' && tr('تخصيص النظام', 'System Customization', 'Personalización')}
              {view === 'cursor' && tr('خصائص المؤشر', 'Cursor Setup', 'Ajustes del Cursor')}
              {view === 'bg' && tr('خصائص الخلفية', 'Background Setup', 'Ajustes de Fondo')}
              {view === 'matrix' && tr('الماتريكس', 'Matrix Effect', 'Efecto Matrix')}
            </DrawerTitle>
          </DrawerHeader>

          <div className="px-6 pb-32 overflow-y-auto custom-scrollbar flex flex-col gap-2">
            <SettingsContent view={view} setView={setView} isLight={isLight} appSettings={appSettings} updateSettings={updateSettings} tr={tr} language={language} />
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
