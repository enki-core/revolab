import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FileText, ChevronLeft, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";
import { LegalContent } from "../components/LegalContent";

export function DesktopCookieBanner({ acceptCookies, isLight, secondsLeft }: { acceptCookies: () => void, isLight?: boolean, secondsLeft: number }) {
  const [showPolicies, setShowPolicies] = useState(false);
  const isTimeUp = secondsLeft <= 0;

  return (
    <div className="relative flex flex-col bg-[#0D0D12]">
      {/* Main Approval View */}
      <div className="flex flex-col items-center justify-center p-10 relative text-center min-h-[380px]">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full animate-pulse" />
          <span className="relative block drop-shadow-[0_0_25px_rgba(108,99,255,0.5)]">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" height="70" width="90" viewBox="0 0 65 46">
              <path stroke="#000" fill="#EAB789" d="M49.157 15.69L44.58.655l-12.422 1.96L21.044.654l-8.499 2.615-6.538 5.23-4.576 9.153v11.114l4.576 8.5 7.846 5.23 10.46 1.96 7.845-2.614 9.153 2.615 11.768-2.615 7.846-7.846 1.96-5.884.655-7.191-7.846-1.308-6.537-3.922z"></path>
              <path fill="#9C6750" d="M32.286 3.749c-6.94 3.65-11.69 11.053-11.69 19.591 0 8.137 4.313 15.242 10.724 19.052a20.513 20.513 0 01-8.723 1.937c-11.598 0-21-9.626-21-21.5 0-11.875 9.402-21.5 21-21.5 3.495 0 6.79.874 9.689 2.42z" clipRule="evenodd" fillRule="evenodd"></path>
              <path fill="#634647" d="M64.472 20.305a.954.954 0 00-1.172-.824 4.508 4.508 0 01-3.958-.934.953.953 0 00-1.076-.11c-.46.252-.977.383-1.502.382a3.154 3.154 0 01-2.97-2.11.954.954 0 00-.833-.634 4.54 4.54 0 01-4.205-4.507c.002-.23.022-.46.06-.687a.952.952 0 00-.213-.767 3.497 3.497 0 01-.614-3.5.953.953 0 00-.382-1.138 3.522 3.522 0 01-1.5-3.992.951.951 0 00-.762-1.227A22.611 22.611 0 0032.3 2.16 22.41 22.41 0 0022.657.001a22.654 22.654 0 109.648 43.15 22.644 22.644 0 0032.167-22.847zM22.657 43.4a20.746 20.746 0 110-41.493c2.566-.004 5.11.473 7.501 1.407a22.64 22.64 0 00.003 38.682 20.6 20.6 0 01-7.504 1.404zm19.286 0a20.746 20.746 0 112.131-41.384 5.417 5.417 0 001.918 4.635 5.346 5.346 0 00-.133 1.182A5.441 5.441 0 0046.879 11a5.804 5.804 0 00-.028.568 6.456 6.456 0 005.38 6.345 5.053 5.053 0 006.378 2.472 6.412 6.412 0 004.05 1.12 20.768 20.768 0 01-20.716 21.897z"></path>
            </svg>
          </span>
        </div>

        <h5 className={`text-3xl font-black mb-4 ${isLight ? 'text-gray-900' : 'text-white'} tracking-tight`}>بوابة الدخول الآمن</h5>
        <p className={`w-full mb-10 text-sm ${isLight ? 'text-gray-600' : 'text-gray-400'} leading-relaxed max-w-sm`}>
          يرجى قراءة والموافقة على <button onClick={() => setShowPolicies(true)} className="text-indigo-400 font-black hover:underline decoration-indigo-400/40 underline-offset-4">سياسات استخدام المنصة</button> قبل الدخول.
        </p>

        <div className="w-full space-y-4">
          <button 
            onClick={acceptCookies} 
            disabled={!isTimeUp}
            className={`w-full font-black py-5 rounded-2xl transition-all flex items-center justify-center gap-4 text-sm shadow-2xl active:scale-95 ${
              isTimeUp 
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30' 
              : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
            }`}
          >
            {isTimeUp ? (
              <>
                <CheckCircle2 size={18} />
                <span>أوافق وأرغب بالدخول</span>
              </>
            ) : (
              <>
                <Clock size={18} className="animate-pulse" />
                <span>انتظر {secondsLeft} ثانية للموافقة...</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Separate Legal Modal Over Everything */}
      <AnimatePresence>
        {showPolicies && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/90 backdrop-blur-lg p-4 md:p-12"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="w-full max-w-5xl h-full max-h-[800px] bg-[#0D0D12] rounded-[2.5rem] border border-white/10 shadow-[0_0_100px_rgba(0,0,0,1)] flex flex-col overflow-hidden"
            >
               <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="text-indigo-400" size={24} />
                    <h2 className="text-xl font-black text-white">مركز الشروط والقوانين</h2>
                  </div>
                  <button 
                    onClick={() => setShowPolicies(false)}
                    className="p-3 bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-gray-400 rounded-2xl transition-all active:scale-90"
                  >
                    <X size={20} />
                  </button>
               </div>
               
               <div className="flex-1 overflow-hidden">
                  <LegalContent />
               </div>

               <div className="p-6 bg-black/20 border-t border-white/5 shrink-0 flex justify-end">
                  <button 
                    onClick={() => setShowPolicies(false)}
                    className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm transition-all active:scale-95"
                  >
                    لقد قرأت الشروط وأرغب بالعودة
                  </button>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MobileCookieBanner({ acceptCookies, isLight, secondsLeft }: { acceptCookies: () => void, isLight?: boolean, secondsLeft: number }) {
  const [showPolicies, setShowPolicies] = useState(false);
  const isTimeUp = secondsLeft <= 0;

  return (
    <div className="relative flex flex-col bg-[#0D0D12] min-h-[450px]">
       {/* Main Approval View */}
       <div className="flex flex-col items-center justify-center p-8 text-center flex-1">
        <div className="relative mb-10">
          <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full" />
          <span className="relative block drop-shadow-[0_0_20px_rgba(108,99,255,0.4)]">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" height="60" width="80" viewBox="0 0 65 46">
              <path stroke="#000" fill="#EAB789" d="M49.157 15.69L44.58.655l-12.422 1.96L21.044.654l-8.499 2.615-6.538 5.23-4.576 9.153v11.114l4.576 8.5 7.846 5.23 10.46 1.96 7.845-2.614 9.153 2.615 11.768-2.615 7.846-7.846 1.96-5.884.655-7.191-7.846-1.308-6.537-3.922z"></path>
              <path fill="#9C6750" d="M32.286 3.749c-6.94 3.65-11.69 11.053-11.69 19.591 0 8.137 4.313 15.242 10.724 19.052a20.513 20.513 0 01-8.723 1.937c-11.598 0-21-9.626-21-21.5 0-11.875 9.402-21.5 21-21.5 3.495 0 6.79.874 9.689 2.42z" clipRule="evenodd" fillRule="evenodd"></path>
              <path fill="#634647" d="M64.472 20.305a.954.954 0 00-1.172-.824 4.508 4.508 0 01-3.958-.934.953.953 0 00-1.076-.11c-.46.252-.977.383-1.502.382a3.154 3.154 0 01-2.97-2.11.954.954 0 00-.833-.634 4.54 4.54 0 01-4.205-4.507c.002-.23.022-.46.06-.687a.952.952 0 00-.213-.767 3.497 3.497 0 01-.614-3.5.953.953 0 00-.382-1.138 3.522 3.522 0 01-1.5-3.992.951.951 0 00-.762-1.227A22.611 22.611 0 0032.3 2.16 22.41 22.41 0 0022.657.001a22.654 22.654 0 109.648 43.15 22.644 22.644 0 0032.167-22.847zM22.657 43.4a20.746 20.746 0 110-41.493c2.566-.004 5.11.473 7.501 1.407a22.64 22.64 0 00.003 38.682 20.6 20.6 0 01-7.504 1.404zm19.286 0a20.746 20.746 0 112.131-41.384 5.417 5.417 0 001.918 4.635 5.346 5.346 0 00-.133 1.182A5.441 5.441 0 0046.879 11a5.804 5.804 0 00-.028.568 6.456 6.456 0 005.38 6.345 5.053 5.053 0 006.378 2.472 6.412 6.412 0 004.05 1.12 20.768 20.768 0 01-20.716 21.897z"></path>
            </svg>
          </span>
        </div>

        <h5 className={`text-2xl font-black mb-4 ${isLight ? 'text-gray-900' : 'text-white'}`}>بوابة الدخول</h5>
        <p className={`w-full mb-10 text-sm ${isLight ? 'text-gray-600' : 'text-gray-400'} leading-relaxed px-4`}>
          يجب الموافقة على <button onClick={() => setShowPolicies(true)} className="text-indigo-400 font-bold underline">قوانين الاستخدام</button> للدخول للمنصة.
        </p>

        <div className="flex flex-col items-center justify-center w-full gap-4 mt-auto">
          <button 
            onClick={acceptCookies} 
            disabled={!isTimeUp}
            className={`w-full font-bold py-5 rounded-2xl transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-4 ${
              isTimeUp 
              ? 'bg-indigo-600 text-white shadow-indigo-600/30' 
              : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
            }`}
          >
            {isTimeUp ? (
               <>
                <CheckCircle2 size={18} />
                <span>أوافق وأدخل</span>
               </>
            ) : (
              <>
                <Clock size={16} className="animate-spin" />
                <span>انتظر {secondsLeft}ث...</span>
              </>
            )}
          </button>
        </div>
      </div>

       {/* Separate Legal Modal Over Everything (Mobile) */}
       <AnimatePresence>
        {showPolicies && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: '100%' }} 
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[10001] bg-[#050508] flex flex-col"
          >
             <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                   <ChevronLeft onClick={() => setShowPolicies(false)} className="text-gray-400 cursor-pointer" />
                   <h2 className="text-lg font-bold text-white">الشروط والقوانين</h2>
                </div>
                <X onClick={() => setShowPolicies(false)} className="text-gray-500" size={20} />
             </div>
             
             <div className="flex-1 overflow-hidden p-2">
               <LegalContent />
             </div>

             <div className="p-6 bg-black/40 border-t border-white/5 shrink-0">
                <button 
                  onClick={() => setShowPolicies(false)}
                  className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold text-sm active:scale-95 shadow-xl shadow-indigo-600/20"
                >
                  فهمت، العودة للموافقة
                </button>
             </div>
          </motion.div>
        )}
       </AnimatePresence>
    </div>
  );
}
