import React, { useState, useEffect, useMemo, useCallback } from 'react';
import * as OTPAuth from 'otpauth';
import { 
  ShieldCheck, Copy, Check, KeyRound, Clock, ShieldAlert, 
  Trash2, Edit3, Pin, PinOff, Tag, Timer, Fingerprint, GripVertical, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { LOCAL_ICONS } from './icons';

interface Account {
  id: string;
  issuer: string;
  label: string;
  secret: string;
  category?: string;
  isPinned?: boolean;
  expiresAt?: number;
}

interface AccountCardProps {
  acc: Account;
  onTogglePin: () => void;
  onCopy: (secret: string, id: string) => void;
  onDelete: () => void;
  onEdit: () => void;
  isPrivacyMode: boolean;
  startGlobalTimer: () => void;
  timerSubscribers: Set<() => void>;
  stopGlobalTimer: () => void;
  timeOffset: number;
  copiedId: string | null;
  isDraggable?: boolean;
  searchTerm?: string;
}

export default function AccountCard({
  acc, onTogglePin, onCopy, onDelete, onEdit, isPrivacyMode,
  startGlobalTimer, timerSubscribers, stopGlobalTimer, timeOffset, copiedId,
  isDraggable = true,
  searchTerm = ""
}: AccountCardProps) {
  const [token, setToken] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isCorrupted, setIsCorrupted] = useState(false);
  
  const dragControls = useDragControls();

  const totp = useMemo(() => {
    try {
      setIsCorrupted(false);
      return new OTPAuth.TOTP({
        issuer: acc.issuer,
        label: acc.label,
        algorithm: 'SHA1',
        digits: 6,
        period: 30,
        secret: acc.secret,
      });
    } catch (e) { 
      setIsCorrupted(true);
      return null; 
    }
  }, [acc.secret, acc.issuer, acc.label]);

  const updateToken = useCallback(() => {
    if (!totp) return;
    try {
      const adjustedNow = Date.now() + (timeOffset * 1000);
      setToken(totp.generate({ timestamp: adjustedNow }));
      const epochSeconds = Math.floor(adjustedNow / 1000);
      setTimeLeft(30 - (epochSeconds % 30));
    } catch (e) { setIsCorrupted(true); }
  }, [totp, timeOffset]);

  useEffect(() => {
    updateToken();
    const subscriber = () => updateToken();
    timerSubscribers.add(subscriber);
    startGlobalTimer();
    return () => {
      timerSubscribers.delete(subscriber);
      stopGlobalTimer();
    };
  }, [updateToken]);

  const progress = (timeLeft / 30) * 100;
  const isExpiring = timeLeft <= 5;

  /**
   * محرك المطابقة الضبابية للأيقونات (Fuzzy Icon Matcher)
   * يقوم بالبحث عن أيقونة مناسبة حتى لو كان اسم الخدمة مركباً أو يحتوي على لاحقات
   */
  const localIcon = useMemo(() => {
    const issuerLower = (acc.issuer || "").toLowerCase();
    const matchedKey = Object.keys(LOCAL_ICONS).find(key => issuerLower.includes(key.toLowerCase()));
    return matchedKey ? LOCAL_ICONS[matchedKey] : null;
  }, [acc.issuer]);

  const canDrag = isDraggable && !searchTerm && !acc.isPinned;

  return (
    <motion.div 
      layout
      dragListener={false}
      dragControls={dragControls}
      className={`group relative bg-[#0f172a] rounded-2xl border p-4 transition-all ${
        canDrag ? 'hover:border-[#3B82F6]/50' : 'opacity-80 border-gray-800'
      }`}
    >
      <div className="flex items-center gap-4">
        <div 
          onPointerDown={(e) => canDrag && dragControls.start(e)}
          className={`p-1 ${canDrag ? 'cursor-grab active:cursor-grabbing text-gray-700 hover:text-blue-400' : 'cursor-not-allowed text-gray-800'}`}
        >
           <GripVertical className="w-5 h-5" />
        </div>

        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600/20 to-indigo-600/20 flex items-center justify-center text-blue-400 font-black text-xl border border-blue-500/10 overflow-hidden p-2">
          {localIcon ? localIcon : (acc.issuer ? acc.issuer[0].toUpperCase() : '?')}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
             <h3 className="text-white font-bold text-sm truncate">{acc.issuer || 'Unknown'}</h3>
             {acc.isPinned && <Pin className="w-3 h-3 text-blue-400 fill-blue-400" />}
             {acc.expiresAt && <Timer className="w-3 h-3 text-amber-400" title="Burner Account" />}
          </div>
          <p className="text-gray-500 text-[10px] truncate">{acc.label || 'No label'}</p>
        </div>

        <div 
          className="text-right cursor-pointer"
          onPointerDown={() => isPrivacyMode && setIsRevealed(true)}
          onPointerUp={() => isPrivacyMode && setIsRevealed(false)}
          onPointerLeave={() => isPrivacyMode && setIsRevealed(false)}
          onClick={() => !isPrivacyMode && !isCorrupted && onCopy(acc.secret, acc.id)}
        >
          {isCorrupted ? (
            <div className="flex flex-col items-end text-red-500">
               <AlertTriangle className="w-5 h-5" />
               <span className="text-[10px] font-bold">مفتاح تالف</span>
            </div>
          ) : (
            <>
              <div className={`text-2xl font-mono font-black tracking-wider transition-all duration-300 ${
                isPrivacyMode && !isRevealed ? 'blur-md select-none scale-95 opacity-20' : 'text-[#3B82F6]'
              }`}>
                {token.slice(0, 3)} {token.slice(3)}
              </div>
              <div className="h-1 w-full bg-gray-800 rounded-full mt-2 overflow-hidden">
                 <motion.div 
                   initial={false}
                   animate={{ 
                     width: `${progress}%`,
                     backgroundColor: isExpiring ? '#ef4444' : progress < 30 ? '#f97316' : '#3b82f6'
                   }}
                   className="h-full"
                 />
              </div>
            </>
          )}
        </div>

        <button 
          onClick={() => !isCorrupted && onCopy(acc.secret, acc.id)}
          disabled={isCorrupted}
          className={`p-2 rounded-xl transition-colors ${isCorrupted ? 'bg-red-900/20 text-red-700 cursor-not-allowed' : 'bg-gray-800/50 text-gray-400 hover:text-white'}`}
        >
          {copiedId === acc.id ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      {acc.category && (
        <div className="absolute -top-2 -right-2 bg-gray-800 text-gray-400 text-[8px] font-bold px-2 py-0.5 rounded-full border border-gray-700 uppercase tracking-tighter">
          {acc.category}
        </div>
      )}
    </motion.div>
  );
}
