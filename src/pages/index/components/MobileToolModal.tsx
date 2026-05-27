import React, { Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { SleekTooltip } from "./SleekTooltip";

export function MobileToolModal({ activeTool, showSplash, isLight, onCloseTool, onTouchStart, onTouchMove, onTouchEndEvent, tr }: any) {
  const translatedTitle = activeTool?.titleEn ? tr(activeTool.title, activeTool.titleEn, activeTool.titleEs || activeTool.titleEn) : activeTool?.title;

  return (
    <AnimatePresence>
      {activeTool && !showSplash && (
        <motion.div key="mobile-tool-wrapper" className="fixed inset-0 z-[500] flex flex-col overflow-hidden pointer-events-none" dir="rtl">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15, ease: "easeOut" }} onClick={onCloseTool} className={`absolute inset-0 ${isLight ? 'bg-white/60' : 'bg-[#050507]/80'} backdrop-blur-md pointer-events-auto z-0`}>
              <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: activeTool.color, opacity: isLight ? 0.03 : 0.08 }} />
            </motion.div>
            <motion.div layoutId={`tool-card-${activeTool.id}`} transition={{ type: "spring", stiffness: 600, damping: 35, mass: 0.4 }} initial={{ borderRadius: 'var(--global-radius)' }} animate={{ borderRadius: 0 }} exit={{ borderRadius: 'var(--global-radius)' }} className="relative z-10 flex flex-col w-full h-full pointer-events-auto group overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]" style={{ background: isLight ? '#ffffff' : '#050507', transformOrigin: 'center' }}>
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }} transition={{ duration: 0.1, ease: "easeOut" }} className="flex flex-col w-full h-full relative z-10">
                <div className={`flex items-center px-6 py-4 ${isLight ? 'bg-white/90' : 'bg-transparent'} backdrop-blur-md border-b border-transparent shrink-0 z-50`} style={{ borderBottomColor: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)' }} onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEndEvent}>
                  <h2 className={`text-lg font-bold leading-tight line-clamp-2 flex-1 break-words ${isLight ? 'text-gray-900' : 'text-white'} mr-2`}>{translatedTitle}</h2>
                  <SleekTooltip text={tr("إغلاق الأداة", "Close Tool", "Cerrar Herramienta")} isLight={isLight}>
                    <button onClick={onCloseTool} className={`mr-auto p-2.5 ${isLight ? 'bg-black/5 hover:bg-black/10 text-gray-900' : 'bg-white/5 hover:bg-white/15 text-white'} rounded-xl transition-colors active:scale-90 touch-manipulation shrink-0`}><ChevronRight size={20} strokeWidth={2.5} /></button>
                  </SleekTooltip>
                </div>
                <div className="tool-scroll-container p-4 relative z-10 pb-24 custom-scrollbar flex-1 flex flex-col overflow-y-auto">
                  <Suspense fallback={
                    <div className="flex-1 flex flex-col items-center justify-center h-full min-h-[300px] gap-4">
                      <div className="relative w-16 h-16 flex items-center justify-center"><motion.div className="absolute inset-0 rounded-2xl border-2 border-transparent" style={{ borderTopColor: activeTool.color, borderBottomColor: activeTool.color }} animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} /><motion.div className="absolute inset-2 rounded-xl border-2 border-transparent opacity-50" style={{ borderLeftColor: activeTool.color, borderRightColor: activeTool.color }} animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} />{activeTool.icon && React.cloneElement(activeTool.icon as React.ReactElement, { size: 28, strokeWidth: 1.25, className: "animate-pulse drop-shadow-lg", color: activeTool.color })}</div>
                      <span className="text-[10px] font-bold tracking-widest uppercase text-gray-500 animate-pulse">{tr('جاري بناء البيئة...', 'Building Environment...', 'Construyendo entorno...')}</span>
                    </div>
                  }>
                    {activeTool.comp}
                  </Suspense>
                </div>
              </motion.div>
            </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
