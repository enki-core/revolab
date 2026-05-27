import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, User, ShieldAlert, Trophy, Zap } from 'lucide-react';

type Player = 'X' | 'O' | null;

interface Move {
  index: number;
  player: Player;
}

export default function TicTacToe() {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [history, setHistory] = useState<Move[]>([]);
  const [isXNext, setIsXNext] = useState(true);
  const [gameMode, setGameMode] = useState<'PVP' | 'CPU'>('CPU');
  const [winner, setWinner] = useState<Player>(null);
  const [startingPlayer, setStartingPlayer] = useState<Player>('X');

  const checkWinner = (squares: Player[]) => {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (let [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
    }
    return null;
  };

  // خوارزمية Minimax المعدلة: الأولوية لـ "منع الخسارة"
  const minimax = (newBoard: Player[], player: Player, depth: number): { score: number; index?: number } => {
    const availSpots = newBoard.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
    const win = checkWinner(newBoard);

    // تعديل الأوزان: الخسارة (X يفوز) هي أسوأ شيء (-20) أكثر من فوز الكمبيوتر (10)
    if (win === 'X') return { score: -20 + depth }; 
    if (win === 'O') return { score: 10 - depth };
    if (availSpots.length === 0) return { score: 0 };

    const moves = [];
    for (let i = 0; i < availSpots.length; i++) {
      const move: any = {};
      move.index = availSpots[i];
      newBoard[availSpots[i]] = player;

      if (player === 'O') {
        const result = minimax(newBoard, 'X', depth + 1);
        move.score = result.score;
      } else {
        const result = minimax(newBoard, 'O', depth + 1);
        move.score = result.score;
      }

      newBoard[availSpots[i]] = null;
      moves.push(move);
    }

    let bestMove = 0;
    if (player === 'O') {
      let bestScore = -10000;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].score > bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    } else {
      let bestScore = 10000;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].score < bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    }
    return moves[bestMove];
  };

  const handleMove = useCallback((index: number) => {
    if (board[index] || winner) return;

    let newBoard = [...board];
    let newHistory = [...history];
    const currentPlayer = isXNext ? 'X' : 'O';

    newBoard[index] = currentPlayer;
    newHistory.push({ index, player: currentPlayer });

    const playerMoves = newHistory.filter(m => m.player === currentPlayer);
    if (playerMoves.length > 3) {
      const oldestMove = playerMoves[0];
      newBoard[oldestMove.index] = null;
      newHistory = newHistory.filter(m => m !== oldestMove);
    }

    setBoard(newBoard);
    setHistory(newHistory);
    
    const result = checkWinner(newBoard);
    if (result) {
      setWinner(result);
      setStartingPlayer(result);
    } else {
      setIsXNext(!isXNext);
    }
  }, [board, winner, isXNext, history]);

  useEffect(() => {
    if (gameMode === 'CPU' && !isXNext && !winner) {
      const timer = setTimeout(() => {
        const bestMove = minimax([...board], 'O', 0);
        if (bestMove.index !== undefined) handleMove(bestMove.index);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isXNext, gameMode, winner, board, handleMove]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setHistory([]);
    setWinner(null);
    setIsXNext(startingPlayer === 'X');
  };

  return (
    <div className="flex flex-col items-center space-y-4 py-2" dir="rtl">
      <div className="flex gap-2 p-1 bg-[#1A1A25] rounded-lg border border-[#2A2A3A]">
        <button onClick={() => { setGameMode('CPU'); resetGame(); }} className={`px-3 py-1.5 rounded-md text-[10px] flex items-center gap-2 transition-all ${gameMode === 'CPU' ? 'bg-[#FF4D4D] text-white shadow-lg shadow-[#FF4D4D]/20' : 'text-[#55556A]'}`}>
          <ShieldAlert size={14} /> ذكاء اصطناعي
        </button>
        <button onClick={() => { setGameMode('PVP'); resetGame(); }} className={`px-3 py-1.5 rounded-md text-[10px] flex items-center gap-2 transition-all ${gameMode === 'PVP' ? 'bg-[#10B981] text-white' : 'text-[#55556A]'}`}>
          <User size={14} /> ضد بشري
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 bg-[#2A2A3A]/20 p-2 rounded-xl">
        {board.map((cell, i) => {
          const playerMoves = history.filter(m => m.player === (isXNext ? 'X' : 'O'));
          const isOldest = playerMoves.length === 3 && playerMoves[0].index === i;
          return (
            <button
              key={i}
              onClick={() => handleMove(i)}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[#0A0A0F] border-2 transition-all flex items-center justify-center text-3xl font-black
                ${!cell && !winner ? 'hover:border-[#6C63FF]/50 hover:bg-[#1A1A25] border-[#2A2A3A]' : 'border-[#1A1A25]'}
                ${cell === 'X' ? 'text-[#6C63FF]' : 'text-[#10B981]'}
                ${isOldest ? 'opacity-30 blur-[1px] animate-pulse' : 'opacity-100'}
              `}
            >
              {cell}
            </button>
          );
        })}
      </div>

      {winner && (
        <div className="text-center space-y-3">
          <span className="text-[#10B981] font-bold flex items-center gap-2 justify-center">
            <Trophy size={16} /> الفائز: {winner} (سيبدأ الجولة القادمة)
          </span>
          <button onClick={resetGame} className="px-8 py-2 rounded-full bg-[#6C63FF] text-white text-xs font-bold shadow-lg">العب مجدداً</button>
        </div>
      )}

      {!winner && <button onClick={resetGame} className="p-2 rounded-full bg-[#1A1A25] text-[#55556A] hover:text-white transition-all"><RefreshCw size={18} /></button>}
    </div>
  );
}

