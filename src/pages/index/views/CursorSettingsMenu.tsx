import { useState } from "react";
import { Settings } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from "@/pages/index/components/ui";
import { SettingsContent } from "../components/SettingsContent";
import { getTranslator } from "../utils/translator";

export default function CursorSettingsMenu({ appSettings = {}, language = 'ar' }: { appSettings?: any, language?: string }) {
  const isLight = appSettings.theme === 'light';
  const [view, setView] = useState<'main' | 'cursor' | 'bg' | 'matrix'>('main');
  const tr = getTranslator(language);

  const updateSettings = (newSettings: any) => {
    window.dispatchEvent(new CustomEvent('revo_cursor_update', { detail: { ...appSettings, ...newSettings } }));
  };

  return (
    <DropdownMenu modal={false} onOpenChange={(open) => { if (!open) setTimeout(() => setView('main'), 200) }}>
      <DropdownMenuTrigger asChild>
        <button className={`p-2.5 rounded-xl transition-all active:scale-95 flex items-center gap-2 outline-none cursor-none ${isLight ? 'bg-black/5 hover:bg-black/10 border border-black/10 text-gray-600 hover:text-black' : 'bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white'}`} style={{ cursor: 'none' }}>
          <Settings size={16} className="animate-[spin_4s_linear_infinite]" />
          <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">{tr('تخصيص', 'CUSTOMIZE', 'AJUSTES')}</span>
        </button>
      </DropdownMenuTrigger>
      {/* @ts-ignore */}
      <DropdownMenuContent align="end" className={`w-64 mt-2 shadow-2xl rounded-[1.5rem] p-4 z-[9999] cursor-none transition-all duration-300 ${isLight ? 'bg-white/95 backdrop-blur-2xl border-gray-200' : 'bg-[#0A0A0F]/95 backdrop-blur-2xl border-[#2A2A3A]'}`} dir="rtl">
        <SettingsContent view={view} setView={setView} isLight={isLight} appSettings={appSettings} updateSettings={updateSettings} tr={tr} language={language} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
