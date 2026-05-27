import React from "react";
import { Sparkles, Moon } from "lucide-react";
import { ThemeToggle } from "../components/ThemeToggle";
import { toast } from "sonner";
import { getTranslator } from "../utils/translator";

export function BackgroundProperties({ isLight, appSettings, updateSettings, setView, language = 'ar' }: any) {
  const tr = getTranslator(language);
  return (
    <div className="w-full flex flex-col gap-2 mt-2">
      <div className={`flex items-center justify-between p-4 rounded-xl border ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#1A1A25] border-[#2A2A3A]'}`}>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-gray-500"><Moon size={16} /> {tr('المظهر والنور', 'THEME & LIGHT', 'TEMA Y LUZ')}</div>
        <ThemeToggle isLight={isLight} onToggle={() => { const newTheme = isLight ? 'dark' : 'light'; updateSettings({ theme: newTheme }); }} />
      </div>

      <button onClick={() => setView('matrix')} className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-none ${isLight ? 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100' : 'bg-[#1A1A25] border-[#2A2A3A] text-gray-400 hover:bg-white/5'}`}>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase"><Sparkles size={16} className="text-[#10B981]" /> {tr('خلفية الماتريكس (أرقام)', 'MATRIX BACKGROUND', 'FONDO MATRIX')}</div>
        <div className={`w-3 h-3 rounded-full ${appSettings?.matrixRain !== false ? 'bg-[#10B981] shadow-[0_0_10px_#10B981]' : 'bg-gray-600'}`} />
      </button>
    </div>
  );
}
