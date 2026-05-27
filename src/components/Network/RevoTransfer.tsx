import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Share2, ShieldAlert, Lock, Settings, 
  Ban, AlertTriangle, Cpu, ShieldOff
} from 'lucide-react';

export default function RevoTransfer() {
  // تفعيل وضع الصيانة الشامل
  const [isMaintenance] = useState(true);

  return (
    <div className="flex flex-col gap-6 p-6 bg-[#08080C] rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden min-h-[400px]" dir="rtl">
      
      {/* طبقة قفل الصيانة - تمنع الوصول كلياً */}
      <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/70 backdrop-blur-xl border border-red-500/10">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center px-8"
        >
          <div className="relative mx-auto w-fit mb-6">
            <div className="absolute inset-0 bg-red-600/20 blur-[40px] rounded-full animate-pulse"></div>
            <div className="relative p-6 bg-zinc-900/90 border border-red-500/30 rounded-[2rem] shadow-2xl">
              <Lock className="h-12 w-12 text-red-500" />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="absolute -top-2 -right-2 p-1.5 bg-black border border-red-500/20 rounded-full"
              >
                <Settings size={14} className="text-red-400" />
              </motion.div>
            </div>
          </div>
          
          <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-2">
            Transfer Locked
          </h3>
          
          <div className="flex items-center justify-center gap-2 mb-6 py-1 px-4 bg-red-500/10 border border-red-500/20 rounded-full w-fit mx-auto">
             <ShieldOff className="h-3 w-3 text-red-400" />
             <span className="text-[9px] text-red-400 font-mono font-black uppercase tracking-[0.2em]">Maintenance Mode Active</span>
          </div>

          <p className="text-[10px] text-zinc-500 font-bold leading-relaxed max-w-[240px] mx-auto uppercase tracking-wide">
            تم إيقاف عقدة النقل (Node) مؤقتاً لتحديث بروتوكولات التشفير AES-256. جميع القنوات اللاسلكية والـ P2P معطلة حالياً.
          </p>

          <div className="mt-8 flex flex-col gap-2 opacity-40">
            <div className="h-[1px] w-12 bg-red-500/50 mx-auto rounded-full" />
            <span className="text-[8px] text-red-600 font-mono tracking-[0.5em] uppercase">Status: Error_403_Forbidden</span>
          </div>
        </motion.div>
      </div>

      {/* واجهة الأداة الأصلية - مموهة وغير قابلة للتفاعل */}
      <div className="opacity-5 blur-2xl pointer-events-none select-none">
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-500">
              <Share2 size={20} />
            </div>
            <div>
              <h2 className="text-white font-black text-xs uppercase tracking-widest">Revo Transfer</h2>
            </div>
          </div>
        </div>

        <div className="py-20 border-2 border-dashed border-white/10 rounded-[2rem] flex flex-col items-center gap-4">
           <Lock size={40} />
           <p className="text-xs text-white font-bold uppercase">ألقِ الملف هنا</p>
        </div>

        <div className="mt-4 h-12 bg-white/5 rounded-2xl border border-white/5" />
      </div>

      {/* Footer Meta */}
      <div className="mt-auto flex flex-col items-center gap-1 opacity-20 z-10">
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.5em]">RVLB Security Protocol v3.0</p>
      </div>
    </div>
  );
}
