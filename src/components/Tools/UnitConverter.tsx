import React, { useState, useEffect, useCallback } from "react";
import { 
  ArrowRightLeft, Ruler, Weight, Thermometer, 
  Zap, Database, Clock, ChevronDown, Sparkles, Activity
} from "lucide-react";

interface UnitCategory {
  icon: React.ElementType;
  units: Record<string, number | string>;
}

// قاعدة بيانات الوحدات الشاملة المحدثة
const unitData: Record<string, UnitCategory> = {
  "المسافة": { icon: Ruler, units: { "متر": 1, "كيلومتر": 1000, "سنتيمتر": 0.01, "ميل": 1609.34, "قدم": 0.3048, "بوصة": 0.0254 } },
  "الوزن": { icon: Weight, units: { "كيلوجرام": 1, "جرام": 0.001, "طن": 1000, "رطل": 0.453592, "أوقية": 0.0283495 } },
  "الحرارة": { icon: Thermometer, units: { "سيلزيوس": "C", "فهرنهايت": "F", "كلفن": "K" } },
  "البيانات": { icon: Database, units: { "بايت": 1, "كيلوبايت": 1024, "ميجابايت": 1048576, "جيجابايت": 1073741824, "تيرابايت": 1099511627776 } },
  "الزمن": { icon: Clock, units: { "ثانية": 1, "دقيقة": 60, "ساعة": 3600, "يوم": 86400, "أسبوع": 604800 } },
  "الطاقة": { icon: Zap, units: { "وات": 1, "كيلووات": 1000, "حصان": 745.7 } }
};

export default function UnitConverter() {
  const [category, setCategory] = useState("المسافة");
  const [fromUnit, setFromUnit] = useState("متر");
  const [toUnit, setToUnit] = useState("كيلومتر");
  const [value, setValue] = useState<string>("1");
  const [result, setResult] = useState<string>("0");

  const convert = useCallback(() => {
    const val = parseFloat(value);
    if (isNaN(val)) return "0";

    if (category === "الحرارة") {
      if (fromUnit === toUnit) return val.toString();
      let celsius = fromUnit === "سيلزيوس" ? val : fromUnit === "فهرنهايت" ? (val - 32) * 5/9 : val - 273.15;
      let final = toUnit === "سيلزيوس" ? celsius : toUnit === "فهرنهايت" ? (celsius * 9/5) + 32 : celsius + 273.15;
      return final.toFixed(2);
    } else {
      const factorFrom = unitData[category].units[fromUnit] as number;
      const factorTo = unitData[category].units[toUnit] as number;
      if (factorFrom === undefined || factorTo === undefined) return "0";
      const final = (val * factorFrom) / factorTo;
      return final < 0.00001 ? final.toExponential(4) : final.toLocaleString(undefined, { maximumFractionDigits: 6 });
    }
  }, [value, fromUnit, toUnit, category]);

  useEffect(() => {
    setResult(convert());
  }, [value, fromUnit, toUnit, category]);

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    const firstUnits = Object.keys(unitData[cat].units);
    setFromUnit(firstUnits[0]);
    setToUnit(firstUnits[1] || firstUnits[0]);
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-[#08080C] rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden" dir="rtl">
      
      {/* Header */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-500">
            <ArrowRightLeft size={20} />
          </div>
          <div>
            <h2 className="text-white font-black text-xs uppercase tracking-widest leading-none">محول الوحدات الشامل</h2>
            <p className="text-[8px] text-gray-500 font-mono mt-1 italic uppercase">مقاييس عالمية الإصدار 3.2</p>
          </div>
        </div>
        <div className="p-2 bg-white/5 rounded-xl border border-white/5">
          <Activity size={16} className="text-blue-400 animate-pulse" />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar no-scrollbar">
        {Object.keys(unitData).map((cat) => {
          const Icon = unitData[cat].icon;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black transition-all whitespace-nowrap border ${
                category === cat ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-white/5 border-white/5 text-white/30 hover:text-white'
              }`}
            >
              <Icon size={14} />
              {cat}
            </button>
          );
        })}
      </div>

      {/* Input Section */}
      <div className="space-y-4">
        <div className="relative group">
          <input 
            type="text" 
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/[^0-9.]/g, ''))}
            className="w-full bg-[#12121A] border border-white/10 rounded-2xl py-5 pr-5 pl-14 text-white text-xl font-black outline-none focus:border-blue-500/30 transition-all" 
            placeholder="0.00"
          />
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-600 font-mono text-xs font-bold uppercase">المدخل</div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <select 
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="bg-[#1A1A25] border border-white/5 rounded-xl p-3.5 text-white text-[10px] font-bold outline-none cursor-pointer"
          >
            {Object.keys(unitData[category].units).map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <select 
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="bg-[#1A1A25] border border-white/5 rounded-xl p-3.5 text-white text-[10px] font-bold outline-none cursor-pointer"
          >
            {Object.keys(unitData[category].units).map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      {/* Result Card */}
      <div className="p-6 bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 rounded-3xl text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-5">
           <Sparkles size={40} className="text-blue-500" />
        </div>
        <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-2 italic">النتيجة النهائية</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
           <span className="text-3xl font-black text-white break-all">{result}</span>
           <span className="text-xs font-bold text-gray-500 uppercase">{toUnit}</span>
        </div>
      </div>

      {/* Footer System Branding */}
      <div className="flex justify-center items-center gap-4 opacity-20 pt-2 border-t border-white/5">
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.4em]">محرك ريفو عالي الدقة للتحويل</p>
      </div>
    </div>
  );
}
