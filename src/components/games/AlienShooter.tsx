import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Zap, RotateCcw, Play, Skull, Crosshair } from 'lucide-react';

interface Entity { id: number; x: number; y: number; lastShot?: number; }

export default function AlienShooter() {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [, setTick] = useState(0); 

  const aliensRef = useRef<Entity[]>([]);
  const bulletsRef = useRef<Entity[]>([]);
  const alienBulletsRef = useRef<Entity[]>([]);
  const playerXRef = useRef(50);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>();
  const lastAlienSpawn = useRef(0);
  const lastPlayerShot = useRef(0);

  const reset = () => {
    aliensRef.current = [];
    bulletsRef.current = [];
    alienBulletsRef.current = [];
    setGameState('playing');
  };

  const update = useCallback((time: number) => {
    if (gameState !== 'playing') return;

    // 1. توليد الأعداء (كل 1.5 ثانية - أبطأ قليلاً)
    if (time - lastAlienSpawn.current > 1500) {
      aliensRef.current.push({ id: Math.random(), x: Math.random() * 80 + 10, y: -10, lastShot: time + 1000 });
      lastAlienSpawn.current = time;
    }

    // 2. إطلاق رصاص اللاعب (أبطأ - طلقة كل 500ms)
    if (time - lastPlayerShot.current > 500) { 
      bulletsRef.current.push({ id: Math.random(), x: playerXRef.current, y: 80 });
      lastPlayerShot.current = time;
    }

    // 3. محرك التصادم والحذف الفوري
    const currentAliens = aliensRef.current;
    const currentBullets = bulletsRef.current;

    for (let i = currentBullets.length - 1; i >= 0; i--) {
      let b = currentBullets[i];
      b.y -= 6; // سرعة الرصاصة

      for (let j = currentAliens.length - 1; j >= 0; j--) {
        let a = currentAliens[j];
        const dx = Math.abs(a.x - b.x);
        const dy = Math.abs(a.y - b.y);

        if (dx < 12 && dy < 12) {
          currentAliens.splice(j, 1); 
          currentBullets.splice(i, 1);
          break;
        }
      }
      if (b.y < -5) currentBullets.splice(i, 1);
    }

    // 4. تحريك الأعداء وإطلاق نارهم (بطيء جداً)
    currentAliens.forEach(a => {
      if (a.y < 25) a.y += 1.2;
      a.x += Math.sin(time / 600 + a.id) * 0.4;

      // رصاص العدو: يطلق مرة كل 4 ثوانٍ (بطيء جداً للمناورة)
      if (a.y >= 15 && time - (a.lastShot || 0) > 4000) {
        alienBulletsRef.current.push({ id: Math.random(), x: a.x, y: a.y + 5 });
        a.lastShot = time;
      }
    });

    // 5. تحريك رصاص الأعداء (سرعة هادئة)
    const cAlienBullets = alienBulletsRef.current;
    for (let i = cAlienBullets.length - 1; i >= 0; i--) {
      let b = cAlienBullets[i];
      b.y += 3; // رصاص أبطأ ليسهل الهروب منه
      if (Math.abs(b.x - playerXRef.current) < 8 && b.y > 82 && b.y < 95) {
        setGameState('gameover');
      }
      if (b.y > 105) cAlienBullets.splice(i, 1);
    }

    setTick(time); 
    requestRef.current = requestAnimationFrame(update);
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'playing') requestRef.current = requestAnimationFrame(update);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState, update]);

  const handleControl = (e: any) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = ((clientX - rect.left) / rect.width) * 100;
    playerXRef.current = Math.min(Math.max(x, 5), 95);
  };

  return (
    <div className="flex flex-col items-center gap-4 select-none touch-none">
      <div className="w-full flex justify-center py-3 bg-[#1A1A25] rounded-2xl border border-white/5 shadow-xl">
        <span className="text-[#6C63FF] font-black tracking-[0.3em] text-[10px] uppercase">
          نمط المواجهة التكتيكية • إطلاق هادئ
        </span>
      </div>

      <div 
        ref={containerRef}
        onMouseMove={handleControl}
        onTouchMove={handleControl}
        className="relative w-full h-[450px] bg-[#050507] rounded-[2.5rem] border-2 border-[#1A1A25] overflow-hidden cursor-none"
      >
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.4)_1px,transparent_1px)] bg-[size:24px_24px]" />

        {gameState === 'playing' && (
          <>
            {aliensRef.current.map(a => (
              <div key={a.id} className="absolute text-red-500 drop-shadow-[0_0_15px_red]" style={{ left: `${a.x}%`, top: `${a.y}%` }}>
                <Zap size={38} className="rotate-180" fill="currentColor" />
              </div>
            ))}
            {bulletsRef.current.map(b => (
              <div key={b.id} className="absolute w-2.5 h-8 bg-[#6C63FF] shadow-[0_0_20px_#6C63FF] rounded-full" style={{ left: `${b.x}%`, top: `${b.y}%` }} />
            ))}
            {alienBulletsRef.current.map(b => (
              <div key={b.id} className="absolute w-4 h-4 bg-red-600 shadow-[0_0_15px_red] rounded-full" style={{ left: `${b.x}%`, top: `${b.y}%` }} />
            ))}
            <div className="absolute bottom-10 text-[#6C63FF]" style={{ left: `${playerXRef.current}%`, transform: 'translateX(-50%)', transition: 'left 0.15s ease-out' }}>
              <Rocket size={55} fill="currentColor" className="drop-shadow-[0_0_35px_#6C63FF]" />
            </div>
          </>
        )}

        <AnimatePresence>
          {(gameState === 'start' || gameState === 'gameover') && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 backdrop-blur-3xl z-50 p-10">
              {gameState === 'gameover' ? (
                <>
                  <Skull size={90} className="text-red-600 mb-6" />
                  <h2 className="text-4xl font-black text-white tracking-tighter italic">انتهت المحاولة</h2>
                </>
              ) : (
                <>
                  <Crosshair className="text-[#6C63FF] mb-8 animate-spin-slow" size={70} />
                  <h2 className="text-3xl font-black text-white tracking-[0.4em]">صياد الأهداف</h2>
                </>
              )}
              <button onClick={reset} className="mt-10 px-16 py-5 bg-[#6C63FF] text-white rounded-full font-black shadow-[0_0_40px_rgba(108,99,255,0.4)] hover:scale-105 active:scale-95 transition-all text-xl uppercase">
                 {gameState === 'gameover' ? 'إعادة الإقلاع' : 'بدء الهجوم'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
        ركز في كل طلقة • المراوغة هي مفتاح النجاة
      </p>
    </div>
  );
}
