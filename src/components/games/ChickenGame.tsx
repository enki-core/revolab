import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, Bomb, Coins, RefreshCcw, Zap, Trophy, TrendingUp } from 'lucide-react';

export default function ChickenGame() {
  const [grid, setGrid] = useState<any[]>([]);
  const [bet, setBet] = useState(10);
  const [multiplier, setMultiplier] = useState(1.0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);

  // إنشاء شبكة اللعب (25 مربع، منها 3 قنابل)
  const initGame = () => {
    const newGrid = Array(25).fill(null).map((_, i) => ({
      id: i,
      isBomb: false,
      isRevealed: false
    }));

    // وضع 3 قنابل عشوائية
    let bombsPlaced = 0;
    while (bombsPlaced < 3) {
      const rand = Math.floor(Math.random() * 25);
      if (!newGrid[rand].isBomb) {
        newGrid[rand].isBomb = true;
        bombsPlaced++;
      }
    }

    setGrid(newGrid);
    setIsGameOver(false);
    setIsWon(false);
    setMultiplier(1.0);
    setRevealedCount(0);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleTileClick = (id: number) => {
    if (isGameOver || isWon || grid[id].isRevealed) return;

    const newGrid = [...grid];
    newGrid[id].isRevealed = true;

    if (newGrid[id].isBomb) {
      setIsGameOver(true);
      // كشف كل القنابل عند الخسارة
      setGrid(newGrid.map(t => t.isBomb ? { ...t, isRevealed: true } : t));
    } else {
      const nextMultiplier = multiplier + 0.2;
      setMultiplier(nextMultiplier);
      setRevealedCount(revealedCount + 1);
      setGrid(newGrid);

      // الفوز إذا تم كشف 10 مربعات بدون قنابل
      if (revealedCount + 1 === 10) {
        setIsWon(true);
      }
    }
  };

  return (
    <div className="flex flex-col gap-5 p-5 bg-[#08080C] rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden" dir="rtl">
      
      {/* Header Info */}
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20">
            <Zap size={18} className="text-amber-500" />
          </div>
          <div>
            <h2 className="text-white font-black text-xs uppercase tracking-widest leading-none">Chicken Lab</h2>
            <p className="text-[8px] text-gray-500 font-mono mt-1 italic">RISK ENGINE v4.0</p>
          </div>
        </div>
        <button onClick={initGame} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all">
          <RefreshCcw size={16} className="text-white/40" />
        </button>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#12121A] p-3 rounded-2xl border border-white/5 flex flex-col items-center">
          <span className="text-[8px] text-gray-500 uppercase font-bold">المضاعف</span>
          <div className="flex items-center gap-1 text-emerald-500 font-black text-lg">
            <TrendingUp size={14} />
            x{multiplier.toFixed(1)}
          </div>
        </div>
        <div className="bg-[#12121A] p-3 rounded-2xl border border-white/5 flex flex-col items-center">
          <span className="text-[8px] text-gray-500 uppercase font-bold">النقاط</span>
          <div className="flex items-center gap-1 text-amber-500 font-black text-lg">
            <Coins size={14} />
            {(bet * multiplier).toFixed(0)}
          </div>
        </div>
      </div>

      {/* Game Grid (5x5) */}
      <div className="grid grid-cols-5 gap-2 max-w-[320px] mx-auto">
        {grid.map((tile) => (
          <motion.div
            key={tile.id}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleTileClick(tile.id)}
            className={`aspect-square rounded-xl cursor-pointer flex items-center justify-center border-2 transition-all duration-300
              ${!tile.isRevealed ? 'bg-[#1A1A25] border-white/5 hover:bg-[#252535]' : 
                tile.isBomb ? 'bg-red-500/20 border-red-500/50' : 'bg-amber-500/20 border-amber-500/50'}
            `}
          >
            {tile.isRevealed && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                {tile.isBomb ? <Bomb size={18} className="text-red-500" /> : <span className="text-xl">🥚</span>}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {(isGameOver || isWon) && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
          >
            {isWon ? (
              <>
                <Trophy size={60} className="text-emerald-500 mb-4 animate-bounce" />
                <h3 className="text-white font-black text-xl mb-1 italic">فوز أسطوري!</h3>
                <p className="text-emerald-500 font-mono font-black text-2xl mb-6">+{ (bet * multiplier).toFixed(0) } PT</p>
              </>
            ) : (
              <>
                <Bomb size={60} className="text-red-600 mb-4 animate-pulse" />
                <h3 className="text-white font-black text-xl mb-1 italic">انفجرت الدجاجة!</h3>
                <p className="text-gray-500 text-[10px] mb-6 font-mono tracking-widest uppercase">Target Neutralized</p>
              </>
            )}
            <button 
              onClick={initGame}
              className={`px-10 py-4 rounded-2xl font-black text-xs transition-all shadow-xl
                ${isWon ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'}
              `}
            >
              لعبة جديدة
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-center opacity-20 mt-2">
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.4em]">Revo Strategic Betting System</p>
      </div>
    </div>
  );
}
