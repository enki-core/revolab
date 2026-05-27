import React, { useState, useMemo } from 'react';
import { Calendar, Target, Forward } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTranslator } from "../../pages/index/utils/translator";
import { useLanguage } from "../../pages/index/hooks/useLanguage";

export default function AgeCalculator() {
  const { language } = useLanguage();
  const t = getTranslator(language);

  const monthNames = [
    t("كانون الثاني"), t("شباط"), t("آذار"), t("نيسان"), t("أيار"), t("حزيران"),
    t("تموز"), t("آب"), t("أيلول"), t("تشرين الأول"), t("تشرين الثاني"), t("كانون الأول")
  ];

  const [activeTab, setActiveTab] = useState<'current' | 'future_age' | 'target_year'>('current');
  const [birthDate, setBirthDate] = useState('');
  const [targetVal, setTargetVal] = useState<string>('');

  const result = useMemo(() => {
    if (!birthDate) return t("الرجاء إدخال تاريخ ميلادك أولاً");
    
    const birth = new Date(birthDate);
    if (isNaN(birth.getTime())) return t("تاريخ غير صالح");
    
    const now = new Date();

    if (activeTab === 'current') {
      const diff = now.getTime() - birth.getTime();
      if (diff < 0) return t("هذا التاريخ في المستقبل!");
      
      const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
      const months = Math.floor((diff % (1000 * 60 * 60 * 24 * 365.25)) / (1000 * 60 * 60 * 24 * 30.44));
      const days = Math.floor((diff % (1000 * 60 * 60 * 24 * 30.44)) / (1000 * 60 * 60 * 24));
      
      return t("عمرك الآن: %years% سنة، و %months% شهر، و %days% يوم")
        .replace('%years%', years.toString())
        .replace('%months%', months.toString())
        .replace('%days%', days.toString());
    } 
    
    if (activeTab === 'future_age') {
      const targetAge = parseInt(targetVal);
      if (!targetVal || isNaN(targetAge)) return t("أدخل العمر الذي تريد الوصول إليه");
      if (targetAge <= 0) return t("أدخل عمر منطقي!");
      
      const targetDate = new Date(birth);
      targetDate.setFullYear(birth.getFullYear() + targetAge);
      
      const monthName = monthNames[targetDate.getMonth()];
      const monthNumber = targetDate.getMonth() + 1;
      const year = targetDate.getFullYear();
      
      return t("ستبلغ سن الـ %targetAge% في: %monthName% (%monthNumber%) لعام %year%")
        .replace('%targetAge%', targetAge.toString())
        .replace('%monthName%', monthName)
        .replace('%monthNumber%', monthNumber.toString())
        .replace('%year%', year.toString());
    }

    if (activeTab === 'target_year') {
      const targetYear = parseInt(targetVal);
      if (!targetVal || isNaN(targetYear)) return t("أدخل السنة التي تريد الاستعلام عنها");
      
      const ageInYear = targetYear - birth.getFullYear();
      if (ageInYear < 0) return t("هذه السنة قبل ولادتك!");
      if (ageInYear > 150) return t("سنة بعيدة جداً، أطال الله في عمرك!");
      
      return t("في عام %targetYear% سيكون عمرك تقريباً: %ageInYear% سنة")
        .replace('%targetYear%', targetYear.toString())
        .replace('%ageInYear%', ageInYear.toString());
    }

    return t("أكمل البيانات...");
  }, [birthDate, activeTab, targetVal, t, monthNames]);

  return (
    <div className="flex flex-col space-y-4" dir="rtl">
      <div className="flex gap-1 p-1 bg-[#1A1A25] rounded-lg border border-[#2A2A3A]">
        <button 
          onClick={() => {setActiveTab('current'); setTargetVal('');}} 
          className={`flex-1 py-2 px-1 rounded-md text-[10px] font-bold transition-all ${activeTab === 'current' ? 'bg-[#6C63FF] text-white shadow-lg' : 'text-[#55556A] hover:bg-white/5'}`}
        >
          {t("كم عمري؟")}
        </button>
        <button 
          onClick={() => {setActiveTab('future_age'); setTargetVal('');}} 
          className={`flex-1 py-2 px-1 rounded-md text-[10px] font-bold transition-all ${activeTab === 'future_age' ? 'bg-[#10B981] text-white shadow-lg' : 'text-[#55556A] hover:bg-white/5'}`}
        >
          {t("متى سأبلغ؟")}
        </button>
        <button 
          onClick={() => {setActiveTab('target_year'); setTargetVal('');}} 
          className={`flex-1 py-2 px-1 rounded-md text-[10px] font-bold transition-all ${activeTab === 'target_year' ? 'bg-[#3B82F6] text-white shadow-lg' : 'text-[#55556A] hover:bg-white/5'}`}
        >
          {t("عمري في سنة..")}
        </button>
      </div>

      <div className="space-y-3">
        <div className="relative group">
          <label className="block text-[10px] text-[#55556A] uppercase mb-1 mr-1 tracking-widest font-mono font-bold">{t("تاريخ ميلادك")}</label>
          <div className="relative">
            <input 
              type="date" 
              value={birthDate} 
              onChange={(e) => setBirthDate(e.target.value)} 
              className="w-full bg-[#0A0A0F] border border-[#2A2A3A] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#6C63FF] transition-all" 
            />
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2A2A3A] pointer-events-none" size={16} />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab !== 'current' && (
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <label className="block text-[10px] text-[#55556A] uppercase mb-1 mr-1 tracking-widest font-mono font-bold">
                {activeTab === 'future_age' ? t("العمر المطلوب الوصول إليه") : t("السنة المطلوبة للحساب")}
              </label>
              <div className="relative">
                <input 
                  type="number" 
                  placeholder={activeTab === 'future_age' ? t("مثال: 30") : t("مثال: 2050")}
                  value={targetVal} 
                  onChange={(e) => setTargetVal(e.target.value)} 
                  className={`w-full bg-[#0A0A0F] border border-[#2A2A3A] rounded-xl px-4 py-3 text-sm text-white outline-none transition-all ${activeTab === 'future_age' ? 'focus:border-[#10B981]' : 'focus:border-[#3B82F6]'}`} 
                />
                {activeTab === 'future_age' ? <Target className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2A2A3A]" size={16} /> : <Forward className="absolute left-4 top-1/2 -translate-y-1/2 text-[#2A2A3A]" size={16} />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={`mt-2 p-5 rounded-2xl border transition-all duration-500 flex flex-col items-center justify-center text-center min-h-[100px] shadow-inner
        ${!birthDate ? 'bg-[#1A1A25]/50 border-[#2A2A3A]' : 'bg-[#6C63FF]/5 border-[#6C63FF]/20 shadow-[0_0_20px_rgba(108,99,255,0.05)]'}
      `}>
        <AnimatePresence mode="wait">
          <motion.div
            key={result}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-2"
          >
            <span className={`text-sm font-bold tracking-tight leading-relaxed ${birthDate ? 'text-white' : 'text-[#55556A]'}`}>
              {result}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
