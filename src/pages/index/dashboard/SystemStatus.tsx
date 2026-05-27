import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Download, Trash2, Search } from "lucide-react";
import { createPortal } from "react-dom";
import CursorSettingsMenu from "../views/CursorSettingsMenu";
import { MasterResetModal } from "../components/MasterResetModal";
import { DesktopLangMenu } from "../components/DesktopLangMenu";
import { useInstallPrompt } from "../hooks/useInstallPrompt";
import { clearSystemMemory } from "../utils/system";

export function SystemStatus({ isLight, appSettings, onOpenSearch, language = 'ar', setLanguage }: { isLight?: boolean, appSettings?: any, onOpenSearch?: () => void, language?: string, setLanguage?: (lang: string) => void }) {
  const { installPrompt, handleInstall } = useInstallPrompt();
  const tr = (...args: string[]) => {
    const langIdx: Record<string, number> = { 'ar': 0, 'en': 1, 'es': 2, 'fr': 3, 'zh': 4, 'hi': 5, 'pt': 6, 'ru': 7, 'id': 8, 'de': 9, 'ja': 10, 'ko': 11 };
    const idx = langIdx[language] ?? 0;
    return args[idx] || args[0];
  };

  const currentLangLabel = (() => {
    const labels: Record<string, string> = { 'ar': 'العربية', 'en': 'English', 'es': 'Español', 'fr': 'Français', 'zh': '中文', 'hi': 'हिन्दी', 'pt': 'Português', 'ru': 'Русский', 'id': 'Indonesia', 'de': 'Deutsch', 'ja': '日本語', 'ko': '한국어' };
    return labels[language] || 'العربية';
  })();

  const [showConfirm, setShowConfirm] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className={`fixed top-8 right-8 z-[100] hidden md:flex items-center gap-4 ${isLight ? 'bg-white/95 border-gray-200 shadow-md' : 'bg-[#15151A]/95 border-white/5 shadow-md'} p-3 pr-4 rounded-2xl pointer-events-auto`}
      >
        <div className={`p-2.5 ${isLight ? 'bg-indigo-100 border-indigo-200' : 'bg-indigo-500/10 border-indigo-500/20'} border rounded-xl pointer-events-none`}>
          <Zap size={20} className={isLight ? 'text-indigo-600' : 'text-indigo-400'} />
        </div>
        <div className="flex flex-col pl-2 pointer-events-none">
          <h1 className={`${isLight ? 'text-gray-900' : 'text-white'} font-black text-base uppercase tracking-[0.15em] leading-none mb-1.5 drop-shadow-md`}>{tr('مختبر ريفو', 'REVO LAB', 'REVO LAB')}</h1>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] text-emerald-500 font-mono tracking-[0.2em] uppercase leading-none mt-0.5">System Online</span>
          </div>
        </div>
        {installPrompt && (
          <button onClick={handleInstall} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ml-2 transition-all active:scale-95 border ${isLight ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-700' : 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border-indigo-500/30'}`}>
            <Download size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">{tr('تثبيت', 'INSTALL', 'INSTALAR')}</span>
          </button>
        )}
        <button type="button" onClick={(e) => { e.stopPropagation(); onOpenSearch?.(); }} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ml-2 transition-all active:scale-95 border ${isLight ? 'bg-black/5 hover:bg-black/10 text-gray-700 border-black/10' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'}`} title={tr("البحث السريع", "Quick Search", "Búsqueda Rápida")}>
          <Search size={14} />
          <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">{tr('بحث', 'SEARCH', 'BUSCAR')}</span>
        </button>
        <button onClick={() => { setIsConfirmed(false); setShowConfirm(true); }} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ml-2 transition-all active:scale-95 border ${isLight ? 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200' : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30'}`} title={tr("حذف الذاكرة وتصفير النظام", "Clear Memory", "Borrar Memoria")}>
          <Trash2 size={14} />
          <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">{tr('حذف الذاكرة', 'CLEAR', 'BORRAR')}</span>
        </button>

        <DesktopLangMenu language={language} setLanguage={setLanguage} isLight={isLight} tr={tr} currentLangLabel={currentLangLabel} />

        <div className="w-px h-8 bg-white/10 mx-1" />
        <CursorSettingsMenu appSettings={appSettings} language={language} />
      </motion.div>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showConfirm && (
            <MasterResetModal
              onClose={() => setShowConfirm(false)}
              onConfirm={clearSystemMemory}
              isLight={isLight}
              isConfirmed={isConfirmed}
              setIsConfirmed={setIsConfirmed}
              tr={tr}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
