import { useState, useRef } from "react";
import { FileArchive, Lock, ShieldAlert, Ban, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function ZipAnalyzer() {
  // تفعيل وضع القفل لمنع التحليل
  const [isLocked] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative p-1 space-y-4" dir="rtl">
      
      {/* واجهة قفل النظام الشاملة */}
      <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[#050507]/80 backdrop-blur-2xl rounded-3xl border border-amber-500/20 transition-all duration-700">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center p-8"
        >
          <div className="relative mx-auto w-fit mb-6">
            <div className="absolute inset-0 bg-amber-600/20 blur-3xl rounded-full animate-pulse"></div>
            <div className="relative p-6 bg-zinc-900/90 border border-amber-500/40 rounded-3xl shadow-2xl">
              <Lock className="h-12 w-12 text-amber-500" />
            </div>
            <ShieldAlert className="absolute -bottom-2 -right-2 h-7 w-7 text-amber-600 bg-black rounded-full p-1 border border-amber-500/20" />
          </div>
          
          <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-3">
            Analyzer Offline
          </h3>
          
          <div className="flex items-center justify-center gap-2 mb-5 py-1 px-4 bg-amber-500/10 border border-amber-500/20 rounded-full w-fit mx-auto">
            <AlertCircle className="h-3 w-3 text-amber-400" />
            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
              Core_Scan: Suspended
            </span>
          </div>

          <p className="text-[11px] text-zinc-500 font-bold leading-relaxed max-w-[250px] mx-auto uppercase tracking-wide">
            تم تعليق وحدة فحص الملفات المضغوطة مؤقتاً. النظام يقوم حالياً بتحديث قاعدة بيانات الـ Malware ومكافحة قنابل الـ ZIP.
          </p>

          <div className="mt-10 flex flex-col gap-2">
            <div className="h-[2px] w-12 bg-amber-500/30 mx-auto rounded-full" />
            <span className="text-[8px] text-zinc-700 font-mono tracking-[0.4em] uppercase">
              Auth_Status: Denied_403
            </span>
          </div>
        </motion.div>
      </div>

      {/* المحتوى الأصلي - معطل ومموه */}
      <div className="opacity-5 blur-2xl pointer-events-none select-none">
        <div className="border-2 border-dashed border-white/[0.1] rounded-xl p-6 text-center">
          <FileArchive size={24} className="mx-auto mb-2 text-gray-500" />
          <p className="text-sm text-gray-400">Analyze ZIP Logic</p>
        </div>

        <div className="space-y-2 mt-4">
          <div className="h-10 bg-white/5 rounded-lg border border-white/5" />
          <div className="h-10 bg-white/5 rounded-lg border border-white/5" />
        </div>
      </div>

    </div>
  );
}
