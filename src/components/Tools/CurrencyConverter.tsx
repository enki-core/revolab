import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRightLeft, RefreshCw, Globe, Loader2, TrendingUp } from "lucide-react";
import axios from "axios";
import { getTranslator } from "../../pages/index/utils/translator";
import { useLanguage } from "../../pages/index/hooks/useLanguage";

export default function CurrencyConverter() {
  const { language } = useLanguage();
  const t = getTranslator(language);

  const [amount, setAmount] = useState<string>("1");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("IQD");
  const [rates, setRates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const currencies = [
    { id: "USD", name: t("دولار أمريكي"), symbol: "$" },
    { id: "EUR", name: t("يورو"), symbol: "€" },
    { id: "IQD", name: t("دينار عراقي"), symbol: "ع.ع" },
    { id: "SAR", name: t("ريال سعودي"), symbol: "ر.س" },
    { id: "EGP", name: t("جنيه مصري"), symbol: "ج.م" },
    { id: "AED", name: t("درهم إماراتي"), symbol: "د.إ" },
    { id: "KWD", name: t("دينار كويتي"), symbol: "د.ك" },
    { id: "QAR", name: t("ريال قطري"), symbol: "ر.ق" },
    { id: "OMR", name: t("ريال عماني"), symbol: "ر.ع" },
    { id: "BHD", name: t("دينار بحريني"), symbol: "د.ب" },
    { id: "JOD", name: t("دينار أردني"), symbol: "د.أ" },
    { id: "LYD", name: t("دينار ليبي"), symbol: "د.ل" },
    { id: "DZD", name: t("دينار جزائري"), symbol: "د.ج" },
    { id: "MAD", name: t("درهم مغربي"), symbol: "د.م" },
    { id: "TND", name: t("دينار تونسي"), symbol: "د.ت" },
    { id: "LBP", name: t("ليرة لبنانية"), symbol: "ل.ل" },
    { id: "SYP", name: t("ليرة سورية"), symbol: "ل.س" },
    { id: "YER", name: t("ريال يمني"), symbol: "ر.ي" },
    { id: "SDG", name: t("جنيه سوداني"), symbol: "ج.س" },
  ];

  const fetchLiveRates = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`https://api.exchangerate-api.com/v4/latest/USD`);
      setRates(res.data.rates);
    } catch (e) {
      console.error("API Error");
    } finally {
      setTimeout(() => setLoading(false), 600);
    }
  };

  useEffect(() => {
    fetchLiveRates();
  }, []);

  const convert = () => {
    if (!rates[fromCurrency] || !rates[toCurrency]) return "0";
    const val = parseFloat(amount) || 0;
    const inUsd = val / rates[fromCurrency];
    const result = inUsd * rates[toCurrency];
    
    if (result >= 1000) {
      return Math.floor(result).toLocaleString("en-US");
    } else {
      return result.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    }
  };

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-[#08080C] rounded-[2.5rem] border border-white/5 shadow-2xl relative select-none" dir="rtl">
      
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-500">
            <Globe size={18} className={loading ? "animate-spin" : ""} />
          </div>
          <div>
            <h2 className="text-white font-black text-xs uppercase tracking-widest leading-none">Revo Currency</h2>
            <p className="text-[8px] text-gray-500 font-mono mt-1 italic uppercase">Smart Precision Mode</p>
          </div>
        </div>
        <button onClick={fetchLiveRates} className="p-2 bg-white/5 rounded-xl transition-transform active:rotate-180">
          <RefreshCw size={14} className={`text-white/40 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 items-center px-1">
        <div className="col-span-3 space-y-1">
          <span className="text-[9px] text-gray-400 font-bold uppercase mr-1">{t("من")}</span>
          <select 
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
            className="w-full bg-[#12121A] border border-white/5 rounded-xl p-3 text-white text-[10px] font-bold outline-none cursor-pointer hover:border-emerald-500/30 transition-colors"
          >
            {currencies.map(c => <option key={c.id} value={c.id} className="bg-[#12121A]">{c.name}</option>)}
          </select>
        </div>

        <div className="col-span-1 flex justify-center pt-4">
          <button onClick={swapCurrencies} className="p-2 bg-emerald-600 rounded-lg text-white shadow-lg active:scale-90 transition-all">
            <ArrowRightLeft size={14} />
          </button>
        </div>

        <div className="col-span-3 space-y-1">
          <span className="text-[9px] text-gray-400 font-bold uppercase mr-1">{t("إلى")}</span>
          <select 
            value={toCurrency}
            onChange={(e) => setToCurrency(e.target.value)}
            className="w-full bg-[#12121A] border border-white/5 rounded-xl p-3 text-white text-[10px] font-bold outline-none cursor-pointer hover:border-emerald-500/30 transition-colors"
          >
            {currencies.map(c => <option key={c.id} value={c.id} className="bg-[#12121A]">{c.name}</option>)}
          </select>
        </div>
      </div>

      <div className="relative">
        <input 
          type="number" 
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          className="w-full bg-[#12121A] border border-white/10 rounded-2xl py-6 pr-6 pl-16 text-white text-3xl font-black outline-none focus:border-emerald-500/30 text-left transition-all" 
        />
        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-emerald-500 font-black text-xs">
          {currencies.find(c => c.id === fromCurrency)?.symbol}
        </div>
      </div>

      <div className="p-8 bg-white/[0.02] border border-white/5 rounded-[2rem] text-center relative overflow-hidden">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loader"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-2 py-2"
            >
              <Loader2 className="animate-spin text-emerald-500" size={24} />
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ y: 10, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <p className="text-[9px] text-emerald-500 font-black uppercase tracking-[0.2em] mb-3 italic">{t("النتيجة النهائية")}</p>
              <div className="flex items-baseline justify-center gap-3">
                 <span className="text-5xl font-black text-white tracking-tighter">{convert()}</span>
                 <span className="text-sm font-bold text-gray-500 uppercase">{toCurrency}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between px-2 opacity-20">
        <div className="flex items-center gap-1">
          <TrendingUp size={10} className="text-emerald-500" />
          <span className="text-[7px] text-white font-mono uppercase">Precision: Smart Sync</span>
        </div>
        <p className="text-[7px] text-white font-mono uppercase tracking-widest">Revo Financial Lab</p>
      </div>
    </div>
  );
}
