import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Trophy, RefreshCcw, Star, AlertCircle, CheckCircle2 } from 'lucide-react';

const questions = [
  { country: "العراق", capital: "بغداد", options: ["بغداد", "البصرة", "أربيل", "الموصل"] },
  { country: "فلسطين", capital: "القدس", options: ["يافا", "غزة", "القدس", "رام الله"] },
  { country: "اليابان", capital: "طوكيو", options: ["أوساكا", "طوكيو", "كيوتو", "سيول"] },
  { country: "ألمانيا", capital: "برلين", options: ["ميونخ", "برلين", "هامبورغ", "فرانكفورت"] },
  { country: "مصر", capital: "القاهرة", options: ["الإسكندرية", "القاهرة", "الجيزة", "الأقصر"] },
  { country: "فرنسا", capital: "باريس", options: ["ليون", "مارسيليا", "باريس", "نيس"] }
];

export default function CapitalGames() {
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const handleAnswer = (option: string) => {
    setSelectedAnswer(option);
    const correct = option === questions[currentQ].capital;
    setIsCorrect(correct);
    
    if (correct) setScore(score + 10);

    setTimeout(() => {
      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
        setSelectedAnswer(null);
        setIsCorrect(null);
      } else {
        setShowResult(true);
      }
    }, 1200);
  };

  const resetGame = () => {
    setCurrentQ(0);
    setScore(0);
    setShowResult(false);
    setSelectedAnswer(null);
    setIsCorrect(null);
  };

  if (showResult) {
    return (
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center justify-center p-8 bg-[#0D0D12] rounded-[2.5rem] border border-white/5 text-center gap-4"
      >
        <Trophy size={60} className="text-amber-500 animate-bounce" />
        <h2 className="text-white font-black text-xl">انتهى الاختبار!</h2>
        <div className="p-4 bg-white/5 rounded-2xl border border-white/5 w-full">
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">نقاطك النهائية</p>
          <span className="text-4xl font-black text-cyan-500">{score}</span>
        </div>
        <button 
          onClick={resetGame}
          className="w-full py-4 bg-cyan-600 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-cyan-500 transition-all"
        >
          <RefreshCcw size={16} /> إعادة المحاولة
        </button>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6 bg-[#09090D] rounded-[2.5rem] border border-white/5 shadow-2xl relative" dir="rtl">
      
      {/* Header Info */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
            <Globe size={16} className="text-cyan-500" />
          </div>
          <span className="text-[10px] text-white/40 font-black uppercase tracking-widest">Question {currentQ + 1}/{questions.length}</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/5">
          <Star size={12} className="text-amber-500 fill-amber-500" />
          <span className="text-white font-mono text-xs font-bold">{score}</span>
        </div>
      </div>

      {/* Question Card */}
      <div className="py-8 px-4 bg-[#12121A] rounded-[2rem] border border-white/5 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
        <p className="text-gray-500 text-[10px] font-bold uppercase mb-2">ما هي عاصمة دولة</p>
        <h3 className="text-white text-2xl font-black">{questions[currentQ].country}؟</h3>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-2 gap-3">
        {questions[currentQ].options.map((option, index) => (
          <button
            key={index}
            onClick={() => !selectedAnswer && handleAnswer(option)}
            disabled={!!selectedAnswer}
            className={`py-5 rounded-2xl font-bold text-xs transition-all duration-300 border
              ${selectedAnswer === option 
                ? (isCorrect ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-red-600 border-red-500 text-white') 
                : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10 hover:border-white/20'
              }
              ${selectedAnswer && option === questions[currentQ].capital && !isCorrect ? 'bg-emerald-600/50 border-emerald-500 text-white' : ''}
            `}
          >
            {option}
          </button>
        ))}
      </div>

      {/* Feedback Overlay */}
      <AnimatePresence>
        {selectedAnswer && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl border ${isCorrect ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}
          >
            {isCorrect ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            <span className="text-[10px] font-black uppercase">
              {isCorrect ? 'إجابة عبقرية! +10' : `خطأ! العاصمة هي ${questions[currentQ].capital}`}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-center opacity-10">
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.5em]">Revo Intelligence Education</p>
      </div>
    </div>
  );
}
