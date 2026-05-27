import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RevoTimer() {
  const [activeTab, setActiveTab] = useState<'stopwatch' | 'countdown'>('stopwatch');
  
  // العداد التصاعدي
  const [swTime, setSwTime] = useState(0);
  const [isSwRunning, setIsSwRunning] = useState(false);
  const swRef = useRef<any>(null);

  // العداد التنازلي
  const [cdTime, setCdTime] = useState(0);
  const [isCdRunning, setIsCdRunning] = useState(false);
  const [inputDigits, setInputDigits] = useState('000000'); // تخزين الأرقام كـ String ثابت الطول
  const cdRef = useRef<any>(null);

  // منطق العداد التصاعدي
  useEffect(() => {
    if (isSwRunning) {
      swRef.current = window.setInterval(() => setSwTime(prev => prev + 10), 10);
    } else {
      if (swRef.current) clearInterval(swRef.current);
    }
    return () => { if (swRef.current) clearInterval(swRef.current); };
  }, [isSwRunning]);

  // منطق العد التنازلي
  useEffect(() => {
    if (isCdRunning && cdTime > 0) {
      cdRef.current = window.setInterval(() => {
        setCdTime(prev => {
          if (prev <= 10) {
            setIsCdRunning(false);
            // تنبيه ذكي بانتهاء الوقت (صوت + اهتزاز)
            if ('vibrate' in navigator) navigator.vibrate([200, 100, 200, 100, 500]);
            try {
              const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
              audio.volume = 0.5;
              audio.play();
            } catch(e) {}
            return 0;
          }
          return prev - 10;
        });
      }, 10);
    } else {
      if (cdRef.current) clearInterval(cdRef.current);
    }
    return () => { if (cdRef.current) clearInterval(cdRef.current); };
  }, [isCdRunning, cdTime]);

  // دالة العرض الاحترافية (أصفار شفافة + إزاحة)
  const renderDisplay = (h: number, m: number, s: number, ms?: number) => {
    const format = (n: number) => n.toString().padStart(2, '0');
    
    return (
      <div className="flex items-center justify-center font-mono tracking-[0.2em]" dir="ltr">
        <span className={h > 0 ? "opacity-100" : "opacity-20"}>{format(h)}</span>
        <span className="opacity-30 mx-1 text-sm">:</span>
        <span className={(h > 0 || m > 0) ? "opacity-100" : "opacity-20"}>{format(m)}</span>
        <span className="opacity-30 mx-1 text-sm">:</span>
        <span className={(h > 0 || m > 0 || s > 0) ? "opacity-100" : "opacity-20"}>{format(s)}</span>
        {ms !== undefined && (
          <span className="text-lg opacity-40 ml-2 border-l border-white/10 pl-2 font-light">
            {ms.toString().padStart(2, '0')}
          </span>
        )}
      </div>
    );
  };

  // معالجة الإدخال بأمان (يحمي من مشاكل الحذف بلوحة مفاتيح الهاتف)
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isCdRunning || cdTime > 0) return;
    const clean = e.target.value.replace(/[^0-9]/g, '');
    setInputDigits(clean.padStart(6, '0').slice(-6));
  };

  const startCd = () => {
    const h = parseInt(inputDigits.slice(0, 2));
    const m = parseInt(inputDigits.slice(2, 4));
    const s = parseInt(inputDigits.slice(4, 6));
    const totalMs = (h * 3600 + m * 60 + s) * 1000;
    
    if (totalMs > 0) {
      setCdTime(totalMs);
      setIsCdRunning(true);
    }
  };

  return (
    <div className="flex flex-col space-y-4" dir="rtl">
      {/* التبديل بين النوافذ */}
      <div className="flex gap-1 p-1 bg-[#1A1A25] rounded-lg border border-[#2A2A3A]">
        <button onClick={() => setActiveTab('stopwatch')} className={`flex-1 py-2 rounded-md text-[10px] font-bold transition-all ${activeTab === 'stopwatch' ? 'bg-[#6C63FF] text-white shadow-lg shadow-[#6C63FF]/20' : 'text-[#55556A]'}`}>
          تصاعدي
        </button>
        <button onClick={() => setActiveTab('countdown')} className={`flex-1 py-2 rounded-md text-[10px] font-bold transition-all ${activeTab === 'countdown' ? 'bg-[#10B981] text-white shadow-lg shadow-[#10B981]/20' : 'text-[#55556A]'}`}>
          تنازلي
        </button>
      </div>

      <div className="bg-[#0A0A0F] rounded-2xl p-6 border border-[#2A2A3A] min-h-[220px] flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {activeTab === 'stopwatch' ? (
            <motion.div key="sw" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center w-full">
              <div className="text-3xl font-black text-white mb-10 bg-[#1A1A25] py-6 rounded-xl border border-white/5 shadow-inner">
                {renderDisplay(
                  Math.floor(swTime / 3600000),
                  Math.floor((swTime % 3600000) / 60000),
                  Math.floor((swTime % 60000) / 1000),
                  Math.floor((swTime % 1000) / 10)
                )}
              </div>
              <div className="flex gap-4 justify-center">
                <button onClick={() => setIsSwRunning(!isSwRunning)} className="p-4 rounded-full bg-[#6C63FF]/10 text-[#6C63FF] border border-[#6C63FF]/20 active:scale-90 transition-all">
                  {isSwRunning ? <Pause size={24}/> : <Play size={24}/>}
                </button>
                <button onClick={() => {setSwTime(0); setIsSwRunning(false);}} className="p-4 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 active:scale-90 transition-all">
                  <RotateCcw size={24}/>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="cd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center w-full">
              {isCdRunning || cdTime > 0 ? (
                <div className="space-y-8">
                  <div className={`text-3xl font-black py-6 rounded-xl bg-[#1A1A25] border border-[#10B981]/20 ${cdTime < 5000 && cdTime > 0 ? 'text-red-500 animate-pulse' : 'text-[#10B981]'}`}>
                    {renderDisplay(
                      Math.floor(cdTime / 3600000),
                      Math.floor((cdTime % 3600000) / 60000),
                      Math.floor((cdTime % 60000) / 1000),
                      Math.floor((cdTime % 1000) / 10)
                    )}
                  </div>
                  <div className="flex gap-4 justify-center">
                    <button onClick={() => setIsCdRunning(!isCdRunning)} className="p-4 rounded-full bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20 active:scale-90 transition-all">
                      {isCdRunning ? <Pause size={24}/> : <Play size={24}/>}
                    </button>
                    <button onClick={() => {setIsCdRunning(false); setCdTime(0); setInputDigits('000000');}} className="p-4 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 active:scale-90 transition-all">
                      <RotateCcw size={24}/>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* شاشة الإدخال الذكية */}
                  <div className="relative bg-[#1A1A25] py-6 rounded-xl border border-white/5 shadow-inner group overflow-hidden">
                    {renderDisplay(
                      parseInt(inputDigits.slice(0, 2)),
                      parseInt(inputDigits.slice(2, 4)),
                      parseInt(inputDigits.slice(4, 6))
                    )}
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={inputDigits === '000000' ? '' : inputDigits}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                      onChange={handleInput}
                    />
                  </div>
                  <div className="text-[10px] text-[#55556A] uppercase tracking-widest font-mono">
                أدخل الأرقام للبدء (نمط الإزاحة لليسار)
                  </div>
                  <button onClick={startCd} className="w-full py-4 rounded-xl bg-[#10B981] text-white font-black text-sm shadow-lg shadow-[#10B981]/20 active:scale-95 transition-all">
                    تأكيد الوقت
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
