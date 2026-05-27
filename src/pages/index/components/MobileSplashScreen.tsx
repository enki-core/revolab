import React from "react";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";

export function MobileSplashScreen({ isLight, tr }: { isLight: boolean, tr: any }) {
  return (
    <motion.div key="splash-screen" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.1 }} transition={{ duration: 0.15, ease: "easeOut" }} className={`fixed inset-0 z-[10000] ${isLight ? 'bg-white' : 'bg-[#0a0a0a]'} flex flex-col items-center justify-center`}>
      <div className="relative w-24 h-24 flex items-center justify-center mb-6">
        <div className="absolute inset-0 border-t-2 border-indigo-500 rounded-full animate-spin" style={{ animationDuration: '1.5s' }} />
        <div className="absolute inset-2 border-r-2 border-cyan-400 rounded-full animate-spin" style={{ animationDuration: '1s', animationDirection: 'reverse' }} />
        <Zap size={32} className="text-white animate-pulse" />
      </div>
      <h1 className={`text-2xl font-black ${isLight ? 'text-gray-900 shadow-indigo-200' : 'text-white shadow-indigo-500'} tracking-[0.2em] uppercase drop-shadow-lg`}>Revo Lab</h1>
      <p className="text-[10px] text-gray-400 font-mono tracking-widest mt-2 uppercase">{tr('تهيئة بيئة العمل...', 'Initializing...', 'Inicializando...')}</p>
    </motion.div>
  );
}
