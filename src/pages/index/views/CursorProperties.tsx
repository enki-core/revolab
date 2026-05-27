import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { IOSSwitch } from "../components/IOSSwitch";
import { getCursorShapes } from "../utils/cursorShapes";
import { toast } from "sonner";
import { getTranslator } from "../utils/translator";

export function CursorProperties({ isLight, appSettings, updateSettings, language = 'ar' }: any) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const tr = getTranslator(language);

  const [localSize, setLocalSize] = useState(appSettings?.cursorSize || 48);
  const [localSpeed, setLocalSpeed] = useState(appSettings?.cursorSpeed || 50);
  useEffect(() => { setLocalSize(appSettings?.cursorSize || 48); }, [appSettings?.cursorSize]);
  useEffect(() => { setLocalSpeed(appSettings?.cursorSpeed || 50); }, [appSettings?.cursorSpeed]);

  const shapes = getCursorShapes(tr);

  return (
    <div className="w-full flex flex-col gap-4 mt-2 relative">
      <style dangerouslySetInnerHTML={{__html: `
        .range-hide-cursor::-webkit-slider-thumb { cursor: none !important; }
        .range-hide-cursor::-moz-range-thumb { cursor: none !important; }
      `}} />
      <div className="space-y-2">
        <div className="flex justify-between items-center"><span className="text-[10px] font-bold uppercase text-gray-500">{tr('حجم المؤشر', 'CURSOR SIZE', 'TAMAÑO DEL CURSOR')}</span><span className="text-[10px] font-mono">{localSize}px</span></div>
        <input type="range" min="16" max="100" value={localSize} onChange={(e) => { const v = Number(e.target.value); setLocalSize(v); updateSettings({ cursorSize: v }); }} onWheel={(e) => { const step = 5; let newVal = e.deltaY > 0 ? localSize - step : localSize + step; const v = Math.max(16, Math.min(100, newVal)); setLocalSize(v); updateSettings({ cursorSize: v }); }} className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-none accent-[#6C63FF] range-hide-cursor" />
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between items-center"><span className="text-[10px] font-bold uppercase text-gray-500">{tr('سرعة الاستجابة', 'RESPONSE SPEED', 'VELOCIDAD DE RESPUESTA')}</span><span className="text-[10px] font-mono">{localSpeed}%</span></div>
        <input type="range" min="10" max="100" value={localSpeed} onChange={(e) => { const v = Number(e.target.value); setLocalSpeed(v); updateSettings({ cursorSpeed: v }); }} onWheel={(e) => { const step = 5; let newVal = e.deltaY > 0 ? localSpeed - step : localSpeed + step; const v = Math.max(10, Math.min(100, newVal)); setLocalSpeed(v); updateSettings({ cursorSpeed: v }); }} className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-none accent-[#10B981] range-hide-cursor" />
      </div>

      <div className={`flex items-center justify-between p-3 rounded-xl border ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#1A1A25] border-[#2A2A3A]'}`}>
        <span className="text-[10px] font-bold uppercase text-gray-500">{tr('نقطة المنتصف', 'CENTER DOT', 'PUNTO CENTRAL')}</span>
        <IOSSwitch checked={appSettings?.cursorDot !== false} onChange={(val: boolean) => updateSettings({ cursorDot: val })} />
      </div>

      <div className="space-y-2">
        <span className="text-[10px] font-bold uppercase text-gray-500">{tr('شكل المؤشر', 'CURSOR SHAPE', 'FORMA DEL CURSOR')}</span>
        <button 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className={`w-full p-3 rounded-xl border flex justify-between items-center outline-none cursor-none text-xs font-bold transition-all ${isLight ? 'bg-gray-50 border-gray-200 text-gray-700' : 'bg-[#1A1A25] border-[#2A2A3A] text-white'}`}
        >
          <div className="flex items-center gap-2">
            {shapes.find(s => s.id === (appSettings?.cursorShape || 'default'))?.icon}
            <span>{shapes.find(s => s.id === (appSettings?.cursorShape || 'default'))?.name}</span>
          </div>
          <ChevronDown size={14} className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className={`mt-2 p-2 rounded-xl border shadow-inner max-h-48 overflow-y-auto custom-scrollbar cursor-none ${isLight ? 'bg-white border-gray-200' : 'bg-[#1A1A25] border-[#2A2A3A]'}`}>
                <div className="grid grid-cols-3 gap-2">
                  {shapes.map(s => (
                    <button
                      key={s.id}
                      onClick={() => { updateSettings({ cursorShape: s.id }); setIsDropdownOpen(false); toast.success(`تم تغيير المؤشر إلى ${s.name}`); }}
                      className={`flex flex-col items-center justify-center gap-2 p-2 rounded-lg transition-all cursor-none border ${appSettings?.cursorShape === s.id ? 'bg-[#6C63FF] border-[#6C63FF] text-white shadow-lg' : (isLight ? 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-200' : 'bg-[#1A1A25] border-[#2A2A3A] text-gray-400 hover:bg-white/10')}`}
                    >
                      {s.icon}
                      <span className="text-[9px] font-black uppercase text-center leading-tight">{s.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-2">
        <span className="text-[10px] font-bold uppercase text-gray-500">{tr('لون المؤشر الأساسي', 'PRIMARY COLOR', 'COLOR PRINCIPAL')}</span>
        <div className="flex gap-2">
          {['#6C63FF', '#10B981', '#F43F5E', '#F59E0B', '#3B82F6', '#FFFFFF'].map(c => (
            <button key={c} onClick={() => { updateSettings({ accentColor: c }); toast.success(tr("تم التغيير", "Color Changed", "Color cambiado")); }} className={`w-8 h-8 rounded-full border-2 transition-all cursor-none flex items-center justify-center ${appSettings?.accentColor === c ? 'scale-110 border-white shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'border-transparent opacity-50 hover:opacity-100'}`} style={{ backgroundColor: c }}>
              {appSettings?.accentColor === c && <div className="w-2 h-2 rounded-full bg-white shadow-sm" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
