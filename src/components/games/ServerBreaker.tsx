import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ShieldAlert, Zap, Globe, Server, Activity, Loader2, Skull } from 'lucide-react';

export default function ServerBreaker() {
  const [target, setTarget] = useState('');
  const [isBreaking, setIsBreaking] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const simulationSteps = [
    "جارِ فحص جدار الحماية (Firewall)...",
    "تم اكتشاف ثغرة في منفذ SQL (Port 3306)...",
    "جارِ حقن الكود البرمجي (Payload Injection)...",
    "تجاوز بروتوكولات الأمان SSL...",
    "جارِ محاولة استخراج قواعد البيانات...",
    "تم الوصول إلى صلاحيات الـ Root...",
    "جارِ تحميل ملفات المختبر إلى السيرفر...",
    "تم اختراق النظام بنجاح! 💀"
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const startBreaker = () => {
    if (!target) return;
    setIsBreaking(true);
    setLogs([]);
    setProgress(0);

    let step = 0;
    const interval = setInterval(() => {
      if (step < simulationSteps.length) {
        setLogs(prev => [...prev, `[SYSTEM@REVO]: ${simulationSteps[step]}`]);
        setProgress((prev) => prev + (100 / simulationSteps.length));
        step++;
      } else {
        clearInterval(interval);
        setIsBreaking(false);
      }
    }, 1200);
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-[#08080C] rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden" dir="rtl">

      {/* Header */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-500/10 rounded-xl border border-red-500/20 text-red-500">
            <Terminal size={20} />
          </div>
          <div>
            <h2 className="text-white font-black text-xs uppercase tracking-widest leading-none">Server Breaker</h2>
            <p className="text-[8px] text-gray-500 font-mono mt-1 italic">PENETRATION SIMULATOR v1.0</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-red-500 animate-pulse" />
          <span className="text-[8px] text-red-500 font-black uppercase font-mono tracking-widest">Breach Active</span>
        </div>
      </div>

      {/* Input Section */}
      <div className="relative group">
        <input
          type="text"
          placeholder="أدخل عنوان السيرفر (IP or Domain)..."
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          disabled={isBreaking}
          className="w-full bg-[#0D0D15] border border-white/10 rounded-2xl py-4 pr-5 pl-12 text-white text-xs outline-none focus:border-red-500/30 transition-all font-mono"
        />
        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10" size={18} />
      </div>

      {/* Action Button */}
      <button
        onClick={startBreaker}
        disabled={isBreaking || !target}
        className="w-full py-4 bg-red-600/90 hover:bg-red-500 text-white rounded-2xl font-black text-xs uppercase flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-20 shadow-lg shadow-red-600/20"
      >
        {isBreaking ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
        {isBreaking ? "جاري كسر الحماية..." : "بدء الهجوم البرمجي"}
      </button>

      {/* Terminal Display */}
      <div className="relative">
        <div
          ref={scrollRef}
          className="h-48 bg-black border border-white/5 rounded-2xl p-4 overflow-y-auto font-mono text-[10px] space-y-2 custom-scrollbar"
        >
          {logs.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center opacity-10">
              <Server size={32} className="mb-2" />
              <p className="uppercase tracking-[0.3em]">Waiting for Target</p>
            </div>
          )}
          {logs.map((log, i) => (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              key={i}
              className={`${log.includes('نجاح') ? 'text-red-500 font-black' : 'text-emerald-500/80'}`}
            >
              {log}
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        {isBreaking && (
          <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5 overflow-hidden rounded-b-2xl">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-red-600"
            />
          </div>
        )}
      </div>

      {/* Warning Alert */}
      <div className="flex items-center justify-center gap-2 p-3 bg-red-500/5 border border-red-500/10 rounded-xl">
        <ShieldAlert size={14} className="text-red-500" />
        <p className="text-[7px] text-red-500/70 font-bold uppercase tracking-widest">هذه الأداة لأغراض المحاكاة والتعليم فقط (Ethical Use Only)</p>
      </div>

      <div className="flex justify-center opacity-10">
        <Skull size={12} className="text-white" />
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.5em] mr-2">Revo Lab Offensive System</p>
      </div>
    </div>
  );
}
