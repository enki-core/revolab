import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, RefreshCcw, Trophy, Zap, ArrowLeft, ArrowRight, ArrowDown, RotateCw } from 'lucide-react';

// إعدادات اللعبة
const COLS = 10;
const ROWS = 20;

export default function TetrisGame() {
  const [grid, setGrid] = useState<string[][]>(Array(ROWS).fill(null).map(() => Array(COLS).fill('')));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // منطق بسيط للمحاكاة - في النسخة الكاملة يتم دمج محرك الأشكال
  const resetGame = () => {
    setGrid(Array(ROWS).fill(null).map(() => Array(COLS).fill('')));
    setScore(0);
    setGameOver(false);
  };

  return (
    <div className="flex flex-col gap-5 p-5 bg-[#08080C] rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden" dir="rtl">
      
      {/* Header */}
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-500">
            <LayoutGrid size={20} />
          </div>
          <div>
            <h2 className="text-white font-black text-xs uppercase tracking-widest leading-none">Revo Tetris</h2>
            <p className="text-[8px] text-gray-500 font-mono mt-1 italic uppercase">Block Engine v1.0</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/5">
          <Trophy size={12} className="text-amber-500" />
          <span className="text-white font-mono text-[10px] font-bold">{score}</span>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative flex flex-col items-center">
        {/* ساحة اللعب */}
        <div 
          className="grid gap-[1px] bg-[#1A1A25] border-4 border-[#12121A] rounded-xl overflow-hidden p-1 shadow-inner"
          style={{ 
            gridTemplateColumns: `repeat(${COLS}, 1fr)`,
            width: '200px',
            height: '400px'
          }}
        >
          {grid.map((row, r) => 
            row.map((cell, c) => (
              <div 
                key={`${r}-${c}`} 
                className={`w-full h-full rounded-sm ${cell ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-[#0D0D15]'}`}
              />
            ))
          )}
        </div>

        {/* Game Over Overlay */}
        <AnimatePresence>
          {gameOver && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="absolute inset-0 z-10 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center rounded-xl border border-red-500/30"
            >
              <h3 className="text-white font-black text-xl mb-4 italic">النظام تعطل!</h3>
              <button 
                onClick={resetGame}
                className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs hover:bg-blue-500 transition-all shadow-lg"
              >
                إعادة تشغيل
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Controls - أزرار التحكم اللمسية */}
      <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto mt-2">
        <div />
        <button className="p-4 bg-[#1A1A25] rounded-2xl text-white flex items-center justify-center active:scale-90 transition-all border border-white/5 shadow-xl">
          <RotateCw size={20} />
        </button>
        <div />
        
        <button className="p-4 bg-[#1A1A25] rounded-2xl text-white flex items-center justify-center active:scale-90 transition-all border border-white/5 shadow-xl">
          <ArrowLeft size={20} />
        </button>
        <button className="p-4 bg-[#1A1A25] rounded-2xl text-white flex items-center justify-center active:scale-90 transition-all border border-white/5 shadow-xl">
          <ArrowDown size={20} />
        </button>
        <button className="p-4 bg-[#1A1A25] rounded-2xl text-white flex items-center justify-center active:scale-90 transition-all border border-white/5 shadow-xl">
          <ArrowRight size={20} />
        </button>
      </div>

      <div className="flex justify-between items-center px-4 opacity-20 mt-2">
        <div className="flex items-center gap-1">
          <Zap size={10} className="text-blue-500" />
          <span className="text-[7px] text-white font-mono uppercase tracking-widest">Gravity Enabled</span>
        </div>
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.4em]">Revo Block Defense</p>
      </div>
    </div>
  );
}
