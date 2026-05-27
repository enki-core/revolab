import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Fingerprint, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../../pages/index/hooks/useLanguage';
import { getTranslator } from '../../pages/index/utils/translator';

export default function TasbihCounter() {
  const { language } = useLanguage();
  const t = getTranslator(language);

  const [count, setCount] = useState(() => {
    const saved = localStorage.getItem('revo_tasbih_count');
    return saved ? parseInt(saved) : 0;
  });
  const [target, setTarget] = useState(33);
  const [isSoundOn, setIsSoundOn] = useState(true);

  useEffect(() => {
    localStorage.setItem('revo_tasbih_count', count.toString());
  }, [count]);

  // Pre-load audio once
  const [audio] = useState(() => {
    const a = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
    a.volume = 0.2;
    return a;
  });

  const handleIncrement = () => {
    const newCount = count + 1;
    setCount(newCount);
    
    if ('vibrate' in navigator) {
      // Vibrate specially on target multiples (e.g., 33, 66, 99)
      navigator.vibrate(newCount % target === 0 ? [100, 50, 100] : 40); 
    }

    if (isSoundOn) {
      audio.currentTime = 0; // Restart from beginning if multiple clicks
      audio.play().catch(() => {});
    }
  };

  const resetCounter = () => {
    if(confirm(t("هل تريد تصفير العداد؟"))) setCount(0);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-4 select-none text-black dark:text-white" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      <div className="w-full flex justify-end px-2 mb-2">
         <button onClick={() => setIsSoundOn(!isSoundOn)} className="p-2 bg-gray-100 dark:bg-white/5 rounded-lg text-gray-400 dark:text-gray-500">
            {isSoundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
         </button>
      </div>

      <div className="relative group">
        <motion.div 
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-[#6C63FF]/10 dark:bg-[#6C63FF]/5 blur-3xl rounded-full" 
        />
        <div className="relative w-40 h-40 rounded-full border-4 border-[#6C63FF]/20 dark:border-[#6C63FF]/30 flex flex-col items-center justify-center bg-white dark:bg-[#050507] shadow-[inner_0_0_20px_rgba(108,99,255,0.1)] dark:shadow-none border-t-[#6C63FF]">
          <span className="text-5xl font-black text-black dark:text-white font-mono tracking-tighter">{count}</span>
          <div className="h-1 w-12 bg-gray-200 dark:bg-[#6C63FF]/20 rounded-full mt-2 overflow-hidden">
             <motion.div 
                className="h-full bg-[#6C63FF]" 
                initial={{ width: 0 }}
                animate={{ width: `${count > 0 && count % target === 0 ? 100 : (count % target / target) * 100}%` }}
             />
          </div>
       <span className="text-[8px] text-gray-400 dark:text-[#55556A] uppercase tracking-[0.3em] mt-3 font-black">{t("نبض ريفو")}</span>
        </div>
      </div>

      <div className="w-full space-y-4">
        <button
          onClick={handleIncrement}
          className="w-full py-8 rounded-[2rem] bg-gradient-to-br from-[#6C63FF] to-[#3B82F6] text-white flex flex-col items-center justify-center gap-1 shadow-[0_15px_30px_rgba(108,99,255,0.3)] dark:shadow-[0_10px_25px_rgba(59,130,246,0.2)] active:scale-95 active:shadow-none transition-all group overflow-hidden relative"
        >
          <Fingerprint className="group-hover:scale-110 transition-transform" size={32} />
       <span className="font-black text-xl tracking-widest italic uppercase">{t("اضغط للتسبيح")}</span>
          <div className="absolute inset-0 bg-white/10 opacity-0 group-active:opacity-100 transition-opacity" />
        </button>

        <div className="flex gap-2">
          <button
            onClick={resetCounter}
            className="flex-1 py-4 rounded-2xl bg-gray-100 dark:bg-[#1A1A25] border border-black/5 dark:border-white/5 text-gray-500 dark:text-[#55556A] hover:text-red-400 transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} />
         <span className="text-[10px] font-black uppercase">{t("تصفير")}</span>
          </button>

          <div className="flex-[0.6] relative">
            <select 
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              className="w-full h-full bg-gray-100 dark:bg-[#1A1A25] border border-black/5 dark:border-white/5 text-[10px] font-black text-black dark:text-white rounded-2xl px-4 outline-none appearance-none text-center cursor-pointer hover:border-[#6C63FF]/50 transition-all"
            >
              <option value={33}>33</option>
              <option value={99}>99</option>
              <option value={1000}>1000</option>
            </select>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {count >= target && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-green-500 bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20"
          >
            <Sparkles size={14} />
         <span className="text-[10px] font-black uppercase">{t("تم الإنجاز - تقبل الله")}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
