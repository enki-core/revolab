import React, { useState } from "react";
import { MousePointer2, Image as ImageIcon, ArrowRight, Moon, Trash2 } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { CursorProperties } from "../views/CursorProperties";
import { BackgroundProperties } from "../views/BackgroundProperties";
import { MatrixProperties } from "./MatrixProperties";
import { ThemeToggle } from "./ThemeToggle";
import { MasterResetModal } from "./MasterResetModal";

export function SettingsContent({ view, setView, isLight, appSettings, updateSettings, tr, language }: any) {
  const [showResetModal, setShowResetModal] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleMasterReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  if (view === 'main') {
    return (
      <>
      <div className="flex flex-col gap-3 mt-2">
        <div className={`flex items-center justify-between p-4 rounded-xl border ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-white/5 border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isLight ? 'bg-blue-100 text-blue-600' : 'bg-blue-500/20 text-blue-400'}`}><Moon size={20} /></div>
            <span className="font-bold text-sm">{tr('المظهر', 'Theme', 'Tema')}</span>
          </div>
          <ThemeToggle isLight={isLight} onToggle={() => { const newTheme = isLight ? 'dark' : 'light'; updateSettings({ theme: newTheme }); }} />
        </div>
        
        <button onClick={() => setView('cursor')} className={`flex items-center justify-between p-4 rounded-xl border transition-all active:scale-95 ${isLight ? 'bg-gray-50 hover:bg-gray-100 border-gray-200' : 'bg-white/5 hover:bg-white/10 border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isLight ? 'bg-indigo-100 text-indigo-600' : 'bg-indigo-500/20 text-indigo-400'}`}><MousePointer2 size={20} /></div>
            <span className="font-bold text-sm">{tr('تخصيص المؤشر', 'Cursor Settings', 'Ajustes del Cursor')}</span>
          </div>
          <ArrowRight size={18} className="text-gray-400 rotate-180" />
        </button>
        
        <button onClick={() => setView('bg')} className={`flex items-center justify-between p-4 rounded-xl border transition-all active:scale-95 ${isLight ? 'bg-gray-50 hover:bg-gray-100 border-gray-200' : 'bg-white/5 hover:bg-white/10 border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isLight ? 'bg-emerald-100 text-emerald-600' : 'bg-emerald-500/20 text-emerald-400'}`}><ImageIcon size={20} /></div>
            <span className="font-bold text-sm">{tr('الخلفية والتأثيرات', 'Background & Effects', 'Fondo y Efectos')}</span>
          </div>
          <ArrowRight size={18} className="text-gray-400 rotate-180" />
        </button>
        
        <button onClick={() => setShowResetModal(true)} className={`flex items-center justify-between p-4 rounded-xl border transition-all active:scale-95 ${isLight ? 'bg-red-50 hover:bg-red-100 border-red-200' : 'bg-red-500/5 hover:bg-red-500/10 border-red-500/20'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isLight ? 'bg-red-100 text-red-600' : 'bg-red-500/20 text-red-400'}`}><Trash2 size={20} /></div>
            <span className={`font-bold text-sm ${isLight ? 'text-red-600' : 'text-red-400'}`}>{tr('حذف بيانات النظام', 'Clear System Data', 'Borrar Datos del Sistema')}</span>
          </div>
        </button>
      </div>

      <AnimatePresence>
        {showResetModal && (
          <MasterResetModal isLight={isLight} tr={tr} isConfirmed={isConfirmed} setIsConfirmed={setIsConfirmed} onClose={() => { setShowResetModal(false); setIsConfirmed(false); }} onConfirm={handleMasterReset} />
        )}
      </AnimatePresence>
      </>
    );
  }

  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-100">
      <button onClick={() => setView(view === 'matrix' ? 'bg' : 'main')} className={`flex items-center gap-2 self-start py-2 px-3 mb-4 rounded-lg transition-colors active:scale-95 outline-none cursor-none ${isLight ? 'bg-gray-100 text-gray-700' : 'bg-white/10 text-gray-300'}`}>
        <ArrowRight size={16} />
        <span className="text-xs font-bold">{view === 'matrix' ? tr('رجوع للخلفية', 'Back to BG', 'Volver a Fondo') : tr('رجوع', 'Back', 'Volver')}</span>
      </button>
      <div className="px-1">
        {view === 'cursor' && <CursorProperties isLight={isLight} appSettings={appSettings} updateSettings={updateSettings} language={language} />}
        {view === 'bg' && <BackgroundProperties isLight={isLight} appSettings={appSettings} updateSettings={updateSettings} setView={setView} language={language} />}
        {view === 'matrix' && <MatrixProperties isLight={isLight} appSettings={appSettings} updateSettings={updateSettings} language={language} />}
      </div>
    </div>
  );
}
