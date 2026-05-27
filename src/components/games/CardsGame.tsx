import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, RefreshCcw, Trophy, Target, Hash, Zap, Maximize2, Minimize2, Shield } from 'lucide-react';

const cardIcons = ['🚀', '🛡️', '💻', '📡', '⚡', '🤖', '🔋', '🔮'];

export default function MemoryCards() {
  const [cards, setCards] = useState<any[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]); 
  const [solved, setSolved] = useState<number[]>([]);   
  const [disabled, setDisabled] = useState(false);      
  const [moves, setMoves] = useState(0);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won'>('playing');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initGame = () => {
    const doubledIcons = [...cardIcons, ...cardIcons];
    const shuffled = doubledIcons
      .sort(() => Math.random() - 0.5)
      .map((icon, index) => ({ id: index, icon }));
    
    setCards(shuffled);
    setSolved([]);
    setFlipped([]);
    setMoves(0);
    setGameStatus('playing');
    setDisabled(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleCardClick = (id: number) => {
    if (disabled || flipped.includes(id) || solved.includes(id)) return;

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setDisabled(true); 
      setMoves(prev => prev + 1);

      const firstCard = cards.find(c => c.id === newFlipped[0]);
      const secondCard = cards.find(c => c.id === newFlipped[1]);

      if (firstCard.icon === secondCard.icon) {
        setSolved(prev => [...prev, newFlipped[0], newFlipped[1]]);
        setFlipped([]);
        setDisabled(false);
      } else {
        setTimeout(() => {
          setFlipped([]);
          setDisabled(false);
        }, 1000);
      }
    }
  };

  useEffect(() => {
    if (solved.length === cards.length && cards.length > 0) {
      setGameStatus('won');
    }
  }, [solved, cards]);

  return (
    <div 
      ref={containerRef}
      className={`flex flex-col bg-[#050507] text-white transition-all duration-500 overflow-hidden relative
        ${isFullscreen ? 'fixed inset-0 z-[9999] p-4 sm:p-8' : 'w-full h-[650px] p-5 rounded-[2.5rem] border border-white/5 shadow-2xl'}
      `} 
      dir="rtl"
    >
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6 z-10 shrink-0">
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="p-3 bg-purple-600/20 rounded-2xl border border-purple-500/40">
            <Brain size={24} className="text-purple-400" />
          </div>
          <div>
            <h2 className="text-white font-black text-sm sm:text-xl uppercase italic leading-none">Memory Lab</h2>
            <p className="text-[8px] sm:text-[10px] text-purple-500 font-mono uppercase font-bold tracking-widest mt-1">Purple Security Active</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="px-4 py-2 bg-purple-900/40 rounded-xl border border-purple-500/30 flex items-center gap-3">
             <Target size={16} className="text-purple-400" />
             <span className="text-white font-mono text-sm font-black">{moves}</span>
          </div>
          
          <button onClick={initGame} className="p-3 bg-white/5 hover:bg-purple-500/20 rounded-xl border border-white/10 transition-all">
            <RefreshCcw size={20} className="text-white/70" />
          </button>

          <button onClick={toggleFullscreen} className="p-3 bg-purple-600/20 text-purple-400 rounded-xl border border-purple-500/30 transition-all">
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
        </div>
      </div>

      {/* منطقة اللعب - نظام البطاقات البنفسجية المضمون */}
      <div className="flex-1 flex items-center justify-center w-full z-10 overflow-hidden">
        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-5 w-full h-full max-h-[85%] items-center justify-items-center">
          {cards.map((card) => {
            const isRevealed = flipped.includes(card.id) || solved.includes(card.id);

            return (
              <motion.div
                key={card.id}
                whileHover={!isRevealed ? { scale: 1.05 } : {}}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCardClick(card.id)}
                className={`relative w-full h-full min-h-[90px] sm:min-h-[120px] max-h-[180px] max-w-[140px] cursor-pointer rounded-2xl border-2 transition-all duration-300
                  ${isRevealed ? 'bg-[#581c87] border-purple-300' : 'bg-[#3b0764] border-purple-500/50 shadow-lg'}
                `}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {isRevealed ? (
                      <motion.span
                        key="icon"
                        initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
                        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                        className="text-4xl sm:text-5xl md:text-6xl select-none"
                      >
                        {card.icon}
                      </motion.span>
                    ) : (
                      <motion.div
                        key="shield"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <Shield size={32} className="text-purple-400/20" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* مؤشر حل البطاقة الصغير */}
                {solved.includes(card.id) && (
                  <div className="absolute top-2 right-2">
                    <Zap size={10} className="text-yellow-400 fill-yellow-400" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Win Overlay */}
      <AnimatePresence>
        {gameStatus === 'won' && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute inset-0 z-[100] bg-[#050507]/98 backdrop-blur-3xl flex flex-col items-center justify-center p-8 text-center"
          >
            <Trophy size={100} className="text-purple-400 mb-6 drop-shadow-[0_0_30px_rgba(168,85,247,0.5)]" />
            <h3 className="text-white font-black text-4xl sm:text-7xl mb-4 italic uppercase tracking-tighter">Perfect Sync</h3>
            <p className="text-purple-400 font-mono text-sm sm:text-xl mb-12 uppercase tracking-[0.6em]">Moves: {moves}</p>
            <button 
              onClick={initGame}
              className="px-12 py-5 bg-purple-600 text-white font-black text-sm uppercase tracking-widest rounded-2xl hover:bg-purple-500 transition-all"
            >
              Restart Session
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="mt-4 flex justify-center items-center opacity-20">
        <p className="text-[7px] sm:text-[9px] font-mono tracking-[0.5em] uppercase text-purple-400">Pure_Purple_Logic_Module</p>
      </div>
    </div>
  );
}
