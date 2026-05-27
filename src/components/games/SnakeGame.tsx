import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, Play, RotateCcw, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<number | null>(null);

  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    return newFood;
  }, []);

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // اصطدام بالذات
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        setIsPaused(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // أكل الطعام
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood());
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, generateFood]);

  useEffect(() => {
    gameLoopRef.current = window.setInterval(moveSnake, 150);
    return () => { if (gameLoopRef.current) clearInterval(gameLoopRef.current); };
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setIsGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  return (
    <div className="flex flex-col items-center gap-4 p-2" dir="rtl">
      {/* العداد */}
      <div className="flex justify-between w-full px-4 py-2 bg-[#1A1A25] rounded-xl border border-white/5">
        <div className="flex items-center gap-2 text-[#10B981]">
          <Trophy size={16} />
          <span className="font-mono font-bold">{score}</span>
        </div>
        <button onClick={() => setIsPaused(!isPaused)} className="text-xs text-gray-400 font-bold uppercase">
          {isPaused ? 'استمرار' : 'إيقاف'}
        </button>
      </div>

      {/* ساحة اللعب */}
      <div 
        className="relative bg-[#0A0A0F] border-2 border-[#1A1A25] rounded-xl shadow-inner overflow-hidden"
        style={{ width: '240px', height: '240px', display: 'grid', gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isSnake = snake.some(s => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;

          return (
            <div 
              key={i} 
              className={`w-full h-full border-[0.1px] border-white/5 ${isSnake ? 'bg-[#6C63FF] rounded-sm' : isFood ? 'bg-[#10B981] rounded-full animate-pulse shadow-[0_0_10px_#10B981]' : ''}`}
            />
          );
        })}

        {isGameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm">
            <h2 className="text-red-500 font-black text-xl mb-4">GAME OVER</h2>
            <button onClick={resetGame} className="p-3 bg-white text-black rounded-full hover:scale-110 transition-all">
              <RotateCcw size={24} />
            </button>
          </div>
        )}
      </div>

      {/* أزرار التحكم للجوال */}
      <div className="grid grid-cols-3 gap-2">
        <div />
        <button onClick={() => direction.y === 0 && setDirection({ x: 0, y: -1 })} className="p-4 bg-[#1A1A25] rounded-xl border border-white/10"><ChevronUp /></button>
        <div />
        <button onClick={() => direction.x === 0 && setDirection({ x: -1, y: 0 })} className="p-4 bg-[#1A1A25] rounded-xl border border-white/10"><ChevronLeft /></button>
        <button onClick={() => direction.y === 0 && setDirection({ x: 0, y: 1 })} className="p-4 bg-[#1A1A25] rounded-xl border border-white/10"><ChevronDown /></button>
        <button onClick={() => direction.x === 0 && setDirection({ x: 1, y: 0 })} className="p-4 bg-[#1A1A25] rounded-xl border border-white/10"><ChevronRight /></button>
      </div>

      {isPaused && !isGameOver && (
        <button onClick={() => setIsPaused(false)} className="flex items-center gap-2 px-8 py-3 bg-[#6C63FF] text-white rounded-full font-bold shadow-lg shadow-[#6C63FF]/30">
          <Play size={18} fill="currentColor" /> ابدأ اللعب
        </button>
      )}
    </div>
  );
}
