import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ghost, ShieldCheck, Copy, Trash2, Eye, EyeOff, Lock, Unlock, AlertCircle } from 'lucide-react';

export default function RevoZero() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [coverText, setCoverText] = useState('');
  const [secretText, setSecretText] = useState('');
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  // Zero-width characters
  const ZW_0 = '\u200B'; // Zero Width Space
  const ZW_1 = '\u200C'; // Zero Width Non-Joiner
  const MARKER = '\u200D\u200D'; // Zero Width Joiner x2

  const encode = () => {
    if (!coverText || !secretText) {
      setError('الرجاء إدخال النص الظاهر والنص السري');
      return;
    }
    setError('');

    try {
      const binary = Array.from(new TextEncoder().encode(secretText))
        .map(byte => byte.toString(2).padStart(8, '0'))
        .join('');

      const hidden = MARKER + Array.from(binary)
        .map(bit => bit === '0' ? ZW_0 : ZW_1)
        .join('') + MARKER;

      // Insert hidden text after the first character of cover text
      const encoded = coverText.slice(0, 1) + hidden + coverText.slice(1);
      setResult(encoded);
    } catch (err) {
      setError('فشل عملية التشفير');
    }
  };

  const decode = () => {
    if (!coverText) {
      setError('الرجاء إدخال النص الذي يحتوي على الرسالة السرية');
      return;
    }
    setError('');

    try {
      const regex = new RegExp(`${MARKER}([${ZW_0}${ZW_1}]+)${MARKER}`);
      const match = coverText.match(regex);

      if (!match) {
        setError('لم يتم العثور على أي رسالة مخفية في هذا النص');
        setSecretText('');
        return;
      }

      const binary = Array.from(match[1])
        .map(char => char === ZW_0 ? '0' : '1')
        .join('');

      const bytes = [];
      for (let i = 0; i < binary.length; i += 8) {
        bytes.push(parseInt(binary.slice(i, i + 8), 2));
      }

      const decoded = new TextDecoder().decode(new Uint8Array(bytes));
      setSecretText(decoded);
    } catch (err) {
      setError('فشل في استخراج الرسالة. قد يكون النص تالفاً');
    }
  };

  const copyToClipboard = () => {
    const textToCopy = mode === 'encode' ? result : secretText;
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setCoverText('');
    setSecretText('');
    setResult('');
    setError('');
  };

  return (
    <div className="flex flex-col gap-5 p-6 bg-[#08080C] rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden" dir="rtl">

      {/* Background Glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 blur-[100px] rounded-full" />

      {/* Header */}
      <div className="flex justify-between items-center relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-blue-500">
            <Ghost size={20} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-white font-black text-sm uppercase tracking-widest leading-none">RevoZero</h2>
            <p className="text-[9px] text-gray-500 font-mono mt-1 italic uppercase tracking-tighter">Zero-Width Steganography</p>
          </div>
        </div>
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          <button
            onClick={() => { setMode('encode'); clear(); }}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all ${mode === 'encode' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-500 hover:text-gray-300'}`}
          >
            إخفاء
          </button>
          <button
            onClick={() => { setMode('decode'); clear(); }}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all ${mode === 'decode' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-gray-500 hover:text-gray-300'}`}
          >
            كشف
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-4 relative z-10">

        {/* Input Area */}
        <div className="space-y-2">
          <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest mr-1">
            {mode === 'encode' ? 'النص الظاهر (Cover Text)' : 'النص المشفر'}
          </label>
          <div className="relative group">
            <textarea
              value={coverText}
              onChange={(e) => setCoverText(e.target.value)}
              placeholder={mode === 'encode' ? "اكتب هنا النص العادي الذي سيراه الجميع..." : "الصق النص الذي يحتوي على الرسالة المخفية هنا..."}
              className="w-full h-24 bg-[#0D0D15] border border-white/10 rounded-2xl p-4 text-white text-xs outline-none focus:border-blue-500/30 transition-all resize-none font-sans"
            />
          </div>
        </div>

        {mode === 'encode' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest mr-1">
              الرسالة السرية (Secret Message)
            </label>
            <div className="relative group">
              <input
                type="text"
                value={secretText}
                onChange={(e) => setSecretText(e.target.value)}
                placeholder="اكتب الرسالة التي تريد إخفاءها..."
                className="w-full bg-[#0D0D15] border border-white/10 rounded-2xl py-4 px-5 text-white text-xs outline-none focus:border-blue-500/30 transition-all font-mono"
              />
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10" size={16} />
            </div>
          </motion.div>
        )}

        {/* Action Button */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={mode === 'encode' ? encode : decode}
            className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg ${mode === 'encode'
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
              }`}
          >
            {mode === 'encode' ? <EyeOff size={18} /> : <Eye size={18} />}
            {mode === 'encode' ? 'تشفير وإخفاء' : 'فك التشفير وكشف المستور'}
          </button>

          <button
            onClick={clear}
            className="p-4 bg-white/5 hover:bg-white/10 text-gray-400 rounded-2xl border border-white/10 transition-all"
            title="مسح"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Results Section */}
        <AnimatePresence>
          {(result || secretText || error) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 pt-4 border-t border-white/5"
            >
              {error ? (
                <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500">
                  <AlertCircle size={18} />
                  <p className="text-[10px] font-bold">{error}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest flex items-center gap-2">
                      <ShieldCheck size={14} className="text-emerald-500" />
                      {mode === 'encode' ? 'النص النهائي الجاهز للمشاركة' : 'الرسالة المستخرجة'}
                    </span>
                    <button
                      onClick={copyToClipboard}
                      className="text-[10px] text-blue-500 font-black flex items-center gap-1 hover:text-blue-400 transition-colors"
                    >
                      {copied ? 'تم النسخ!' : <><Copy size={12} /> نسخ</>}
                    </button>
                  </div>
                  <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-xs font-mono break-all min-h-[60px]">
                    {mode === 'encode' ? result : secretText}
                  </div>
                  <p className="text-[8px] text-gray-600 italic text-center uppercase tracking-tighter">
                    {mode === 'encode'
                      ? 'ملاحظة: النص يبدو عادياً، لكنه يحتوي على الرسالة السرية بداخله.'
                      : 'تم استخراج الرسالة بنجاح من الرموز غير المرئية.'}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Footer Branding */}
      <div className="flex justify-center items-center gap-2 opacity-20 pt-2">
        <Lock size={10} className="text-white" />
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.5em]">Revo Lab Cryptography System</p>
      </div>
    </div>
  );
}
