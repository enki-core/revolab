import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, RotateCcw, Trophy, Cpu, Users, Monitor, Maximize2, Minimize2 } from 'lucide-react';
import { Chessboard } from 'react-chessboard';
import { Chess, Square } from 'chess.js';

type GameMode = 'vs-computer' | 'vs-player' | 'ai-vs-ai';

export default function ChessGame() {
  const [game, setGame] = useState(new Chess());
  const [mode, setMode] = useState<GameMode>('vs-player');
  const [winner, setWinner] = useState<string | null>(null);
  const [moveFrom, setMoveFrom] = useState<Square | "">("");
  const [optionSquares, setOptionSquares] = useState({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const lastMoveRef = useRef<{from: string, to: string} | null>(null);
  const moveTimeout = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const evaluateBoard = (chess: Chess) => {
    if (chess.isCheckmate()) return chess.turn() === 'w' ? -10000 : 10000;
    if (chess.isDraw()) return 0;

    const pieceValues: any = { p: 10, n: 32, b: 33, r: 50, q: 90, k: 900 };
    let totalEvaluation = 0;
    const board = chess.board();
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const piece = board[i][j];
        if (piece) {
          const value = pieceValues[piece.type] || 0;
          totalEvaluation += piece.color === 'w' ? value : -value;
        }
      }
    }
    return totalEvaluation;
  };

  const getBestMove = useCallback((currentGame: Chess) => {
    const possibleMoves = currentGame.moves({ verbose: true });
    if (possibleMoves.length === 0) return null;

    let bestMoves: any[] = [];
    const isWhite = currentGame.turn() === 'w';
    let bestValue = isWhite ? -Infinity : Infinity;

    for (const move of possibleMoves) {
      currentGame.move(move);
      const boardValue = evaluateBoard(currentGame);
      currentGame.undo();

      if (isWhite) {
        if (boardValue > bestValue) {
          bestValue = boardValue;
          bestMoves = [move];
        } else if (boardValue === bestValue) {
          bestMoves.push(move);
        }
      } else {
        if (boardValue < bestValue) {
          bestValue = boardValue;
          bestMoves = [move];
        } else if (boardValue === bestValue) {
          bestMoves.push(move);
        }
      }
    }

    // Pick a random move from the best moves to avoid being predictable
    const selectedMove = bestMoves[Math.floor(Math.random() * bestMoves.length)];
    return selectedMove;
  }, []);

  // دالة النقل الفوري
  const makeAMove = useCallback((move: any) => {
    try {
      const gameCopy = new Chess(game.fen());
      const result = gameCopy.move(move);
      if (result) {
        // نحدث الحالة فوراً بدون أي تأخير بصري
        setGame(gameCopy);
        setMoveFrom("");
        setOptionSquares({});
        
        if (gameCopy.isCheckmate()) {
          setWinner(gameCopy.turn() === 'w' ? 'الأسود' : 'الأبيض');
        } else if (gameCopy.isDraw()) {
          setWinner('تعادل');
        }
        return true;
      }
    } catch (e) { return false; }
    return false;
  }, [game]);

  useEffect(() => {
    if (game.isGameOver() || winner) return;
    const isComputerTurn = (mode === 'vs-computer' && game.turn() === 'b') || (mode === 'ai-vs-ai');
    
    if (isComputerTurn) {
      // تقليل التأخير الزمني للـ AI ليكون الرد فورياً تقريباً
      moveTimeout.current = setTimeout(() => {
        const move = getBestMove(game);
        if (move) makeAMove(move);
      }, mode === 'ai-vs-ai' ? 300 : 400); 
    }
    return () => { if (moveTimeout.current) clearTimeout(moveTimeout.current); };
  }, [game, mode, getBestMove, makeAMove, winner]);

  function onSquareClick(square: Square) {
    if (mode === 'ai-vs-ai' || winner) return;
    const piece = game.get(square);

    if (!moveFrom || (piece && piece.color === game.turn())) {
      const moves = game.moves({ square, verbose: true });
      if (moves.length === 0) { setMoveFrom(""); setOptionSquares({}); return; }
      
      const newSquares: any = {};
      moves.forEach((m) => {
        newSquares[m.to] = {
          background: game.get(m.to as Square) 
            ? 'radial-gradient(circle, rgba(255, 0, 0, 0.9) 25%, transparent 30%)' 
            : 'radial-gradient(circle, rgba(46, 213, 115, 0.4) 20%, transparent 25%)',
          borderRadius: '50%',
          border: game.get(m.to as Square) ? '2px solid rgba(255, 255, 255, 0.5)' : 'none',
        };
      });
      newSquares[square] = { background: 'rgba(108, 99, 255, 0.3)' };
      setOptionSquares(newSquares);
      setMoveFrom(square);
    } else {
      makeAMove({ from: moveFrom, to: square, promotion: 'q' });
    }
  }

  return (
    <div 
      ref={containerRef}
      className={`flex flex-col gap-6 bg-[#050507] transition-all duration-500 relative overflow-hidden
        ${isFullscreen ? 'fixed inset-0 z-[9999] p-4 sm:p-10' : 'p-8 rounded-[3rem] border border-white/5 shadow-2xl w-full max-w-4xl mx-auto'}
      `} 
      dir="rtl"
    >
      
      {/* Navigation */}
      <div className="flex justify-between items-center z-10 shrink-0">
        <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/5 gap-1 flex-1 max-w-2xl">
          <button onClick={() => {setMode('vs-computer'); setGame(new Chess()); setWinner(null);}} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black transition-all ${mode === 'vs-computer' ? 'bg-[#6C63FF] text-white' : 'text-gray-500 hover:text-white'}`}>
            <Cpu size={14}/> Revo AI
          </button>
          <button onClick={() => {setMode('vs-player'); setGame(new Chess()); setWinner(null);}} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black transition-all ${mode === 'vs-player' ? 'bg-[#6C63FF] text-white' : 'text-gray-500 hover:text-white'}`}>
            <Users size={14}/> لاعب ضد لاعب
          </button>
          <button onClick={() => {setMode('ai-vs-ai'); setGame(new Chess()); setWinner(null);}} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black transition-all ${mode === 'ai-vs-ai' ? 'bg-[#00D1FF] text-white' : 'text-gray-500 hover:text-white'}`}>
            <Monitor size={14}/> محاكاة AI
          </button>
        </div>

        <button onClick={toggleFullscreen} className="mr-4 p-4 bg-white/5 hover:bg-white/10 text-white/50 hover:text-white rounded-2xl border border-white/5 transition-all">
          {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
        </button>
      </div>

      {/* Board - تم تعطيل الأنميشن هنا */}
      <div className={`flex-1 flex items-center justify-center z-10 ${isFullscreen ? 'h-full max-h-[80vh]' : ''}`}>
        <div className="relative aspect-square w-full max-w-[700px] rounded-3xl overflow-hidden border-[12px] border-[#1A1A25] shadow-2xl">
          <Chessboard 
            id="InstantChess"
            position={game.fen()} 
            onSquareClick={onSquareClick}
            onPieceDrop={(source, target) => makeAMove({ from: source, to: target, promotion: 'q' })}
            arePiecesDraggable={mode !== 'ai-vs-ai'}
            
            // --- أهم تعديل للحركة الفورية ---
            animationDuration={0} 
            positionDuration={0}
            // --------------------------------
            
            customDarkSquareStyle={{ backgroundColor: '#1A1A25' }}
            customLightSquareStyle={{ backgroundColor: '#2A2A3A' }}
            customSquareStyles={optionSquares}
          />
          
          <AnimatePresence>
            {winner && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/95 backdrop-blur-lg z-50 flex flex-col items-center justify-center p-10 text-center">
                <Trophy size={100} className="text-amber-500 mb-6 animate-pulse" />
                <h3 className="text-white font-black text-4xl mb-10 italic tracking-tighter">انتصر {winner}</h3>
                <button onClick={() => {setGame(new Chess()); setWinner(null); setOptionSquares({});}} className="px-16 py-6 bg-[#6C63FF] text-white rounded-full text-sm font-black shadow-2xl active:scale-95 transition-all">مبارارة جديدة</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className={`py-4 text-center rounded-2xl text-[9px] font-black uppercase tracking-[0.4em] bg-white/5 border border-white/5 z-10 shrink-0 ${mode === 'ai-vs-ai' ? 'text-[#00D1FF]' : 'text-white/20'}`}>
        REVO INSTANT ENGINE // NO ANIMATION ACTIVE
      </div>
    </div>
  );
}
