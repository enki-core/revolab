import React, { Suspense, cloneElement, ReactElement } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export function DesktopToolModal({ activeToolObj, isLight, handleCloseTool, tr }: any) {
  const translatedTitle = activeToolObj?.titleEn ? tr(activeToolObj.title, activeToolObj.titleEn, activeToolObj.titleEs || activeToolObj.titleEn) : activeToolObj?.title;

  return (
    <AnimatePresence>
      {activeToolObj && (
        <motion.div key="modal-overlay" className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 lg:p-8 pointer-events-none" style={{ willChange: 'opacity' }}>
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={handleCloseTool} className={`absolute inset-0 ${isLight ? 'bg-white/40' : 'bg-[#020203]/70'} backdrop-blur-md pointer-events-auto`} style={{ willChange: 'opacity' }} />
           <motion.div layoutId={`tool-card-${activeToolObj.id}`} transition={{ type: "spring", stiffness: 500, damping: 30 }} className={`relative w-full max-w-[1200px] h-[90vh] flex flex-col ${isLight ? 'bg-white/95 border-black/10 shadow-[0_30px_100px_rgba(0,0,0,0.1)]' : 'bg-[#0A0A0F]/95 border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.9),inset_0_1px_0_0_rgba(255,255,255,0.05)]'} backdrop-blur-3xl border rounded-[var(--global-radius)] pointer-events-auto overflow-hidden`} style={{ willChange: 'transform, border-radius' }}>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex flex-col w-full h-full">
                <div className={`flex justify-between items-center p-5 sm:p-6 border-b ${isLight ? 'border-black/5 bg-black/[0.02]' : 'border-white/5 bg-white/[0.02]'}`}>
                  <h2 className={`text-xl sm:text-2xl font-black ${isLight ? 'text-gray-900' : 'text-white'} drop-shadow-md flex items-center gap-4`}>
                    <div style={{ color: activeToolObj.color, boxShadow: `0 0 20px ${activeToolObj.color}30` }} className={`p-2.5 ${isLight ? 'bg-black/5 border-black/10' : 'bg-white/5 border-white/10'} rounded-[calc(var(--global-radius)*0.5)] border flex items-center justify-center`}>{activeToolObj.icon && cloneElement(activeToolObj.icon as ReactElement, { size: 32, strokeWidth: 1.5 })}</div>
                    {translatedTitle}
                  </h2>
                  <button onClick={handleCloseTool} title={tr("إغلاق", "Close", "Cerrar")} className={`p-2.5 sm:p-3 ${isLight ? 'bg-black/5 hover:bg-red-500/10 hover:text-red-600 border-black/5 hover:border-red-500/30 text-gray-500' : 'bg-white/5 hover:bg-red-500/20 hover:text-red-400 border-white/5 hover:border-red-500/30 text-gray-400'} border rounded-[calc(var(--global-radius)*0.5)] transition-all active:scale-95 shadow-sm`}><X size={22} /></button>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 scroll-smooth" style={{ overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}>
                  <Suspense fallback={
                    <div className="flex-1 flex flex-col items-center justify-center h-full min-h-[300px] gap-4">
                      <div className="relative w-20 h-20 flex items-center justify-center">
                        <motion.div className="absolute inset-0 rounded-2xl border-2 border-transparent" style={{ borderTopColor: activeToolObj.color, borderBottomColor: activeToolObj.color }} animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} />
                        <motion.div className="absolute inset-2 rounded-xl border-2 border-transparent opacity-50" style={{ borderLeftColor: activeToolObj.color, borderRightColor: activeToolObj.color }} animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} />
                        {activeToolObj.icon && cloneElement(activeToolObj.icon as ReactElement, { size: 32, strokeWidth: 1.25, className: "animate-pulse drop-shadow-lg", color: activeToolObj.color })}
                      </div>
                      <span className="text-xs font-bold tracking-[0.2em] uppercase text-gray-500 animate-pulse mt-2">{tr('جاري بناء البيئة...', 'Building Environment...', 'Construyendo entorno...')}</span>
                    </div>
                  }>
                    {activeToolObj.comp}
                  </Suspense>
                </div>
              </motion.div>
           </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
