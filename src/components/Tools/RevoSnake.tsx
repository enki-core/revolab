import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCw, Gamepad2, Trophy, Apple } from 'lucide-react';
import { useLanguage } from '../../pages/index/hooks/useLanguage';
import { getTranslator } from '../../pages/index/utils/translator';

const GRID_SIZE = 20;

export default function RevoSnake() {
  const { language } = useLanguage();
  const t = getTranslator(language);

  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [direction, setDirection] = useState({ x: 0, y: -1 });
  const [speed, setSpeed] = useState(150);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('snake_high_score') || 0));
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const gameLoopRef = useRef<NodeJS.Timeout>();

  const resetGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) });
    setDirection({ x: 0, y: -1 });
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setSpeed(150);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;

      let newDirection = { ...direction };
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) newDirection = { x: 0, y: -1 }; break;
        case 'ArrowDown': if (direction.y === 0) newDirection = { x: 0, y: 1 }; break;
        case 'ArrowLeft': if (direction.x === 0) newDirection = { x: -1, y: 0 }; break;
        case 'ArrowRight': if (direction.x === 0) newDirection = { x: 1, y: 0 }; break;
        case ' ': setIsPaused(p => !p); return;
        default: return;
      }
      setDirection(newDirection);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) {
      if (gameLoopRef.current) clearTimeout(gameLoopRef.current);
      return;
    }

    gameLoopRef.current = setTimeout(() => {
      const newSnake = [...snake];
      const head = { x: newSnake[0].x + direction.x, y: newSnake[0].y + direction.y };

      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE || newSnake.some(seg => seg.x === head.x && seg.y === head.y)) {
        setGameOver(true);
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('snake_high_score', score.toString());
        }
        return;
      }

      newSnake.unshift(head);

      if (head.x === food.x && head.y === food.y) {
        setScore(s => s + 1);
        setFood({ x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) });
        if (speed > 50) setSpeed(s => s - 5);
      } else {
        newSnake.pop();
      }
      
      setSnake(newSnake);
    }, speed);

    return () => clearTimeout(gameLoopRef.current);
  }, [snake, direction, food, speed, gameOver, isPaused, score, highScore]);

  return (
    <div className="flex flex-col items-center gap-4" dir="ltr">
      <div className="w-full flex justify-between items-center bg-gray-100 dark:bg-gray-800/60 p-3 rounded-2xl border border-gray-200 dark:border-gray-700/80">
        <div className="flex items-center gap-2">
          <Gamepad2 className="text-indigo-500 dark:text-indigo-400" size={20} />
          <h2 className="font-bold text-sm text-gray-800 dark:text-white">RevoSnake</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-gray-800 dark:text-gray-200">
            <Apple className="text-red-500" size={16} /> {score}
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-gray-800 dark:text-gray-200">
            <Trophy className="text-amber-500" size={16} /> {highScore}
          </div>
        </div>
      </div>

      <div className="relative bg-gray-100 dark:bg-black/20 p-2 rounded-2xl border border-gray-200 dark:border-gray-700/80">
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, width: '400px', height: '400px' }} className="bg-gray-200 dark:bg-gray-900/80 rounded-lg overflow-hidden">
          {gameOver && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 rounded-lg">
              <h3 className="text-white text-3xl font-black">{t('انتهت اللعبة')}</h3>
              <p className="text-white/80 mt-1">{t('النتيجة النهائية:')} {score}</p>
              <button onClick={resetGame} className="mt-4 px-6 py-2 bg-indigo-500 text-white rounded-lg font-bold flex items-center gap-2 transition-transform hover:scale-105 active:scale-95">
                <RotateCw size={16} /> {t('إعادة المحاولة')}
              </button>
            </div>
          )}
           {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 rounded-lg">
              <h3 className="text-white text-3xl font-black">{t('متوقف مؤقتاً')}</h3>
              <button onClick={() => setIsPaused(false)} className="mt-4 px-6 py-2 bg-green-500 text-white rounded-lg font-bold transition-transform hover:scale-105 active:scale-95">
                {t('استئناف')}
              </button>
            </div>
          )}
          {snake.map((segment, index) => (
            <div key={index} style={{ gridColumn: segment.x + 1, gridRow: segment.y + 1 }} className={`rounded-sm ${index === 0 ? 'bg-indigo-500' : 'bg-indigo-400/80'}`} />
          ))}
          <div style={{ gridColumn: food.x + 1, gridRow: food.y + 1 }} className="flex items-center justify-center">
             <div className="w-full h-full text-red-500 animate-pulse dark:animate-none"><Apple className="w-full h-full"/></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 w-48">
        <div />
        <button onClick={() => setDirection({ x: 0, y: -1 })} className="p-4 bg-gray-100 dark:bg-gray-800/60 rounded-lg border border-gray-200 dark:border-gray-700/80 flex justify-center items-center text-gray-800 dark:text-white"><ArrowUp /></button>
        <div />
        <button onClick={() => setDirection({ x: -1, y: 0 })} className="p-4 bg-gray-100 dark:bg-gray-800/60 rounded-lg border border-gray-200 dark:border-gray-700/80 flex justify-center items-center text-gray-800 dark:text-white"><ArrowLeft /></button>
        <button onClick={() => setIsPaused(p => !p)} className="p-4 bg-gray-100 dark:bg-gray-800/60 rounded-lg border border-gray-200 dark:border-gray-700/80 flex justify-center items-center text-indigo-500 dark:text-indigo-400">{isPaused ? t("استئناف") : t("إيقاف")}</button>
        <button onClick={() => setDirection({ x: 1, y: 0 })} className="p-4 bg-gray-100 dark:bg-gray-800/60 rounded-lg border border-gray-200 dark:border-gray-700/80 flex justify-center items-center text-gray-800 dark:text-white"><ArrowRight /></button>
        <div />
        <button onClick={() => setDirection({ x: 0, y: 1 })} className="p-4 bg-gray-100 dark:bg-gray-800/60 rounded-lg border border-gray-200 dark:border-gray-700/80 flex justify-center items-center text-gray-800 dark:text-white"><ArrowDown /></button>
        <div />
      </div>
    </div>
  );
}
