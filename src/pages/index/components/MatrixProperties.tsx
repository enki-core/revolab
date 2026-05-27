import React, { useState, useEffect } from "react";
import { IOSSwitch } from "./IOSSwitch";
import { toast } from "sonner";
import { getTranslator } from "../utils/translator";

export function MatrixProperties({ isLight, appSettings, updateSettings, language = 'ar' }: any) {
  const [localSpeed, setLocalSpeed] = useState(appSettings?.matrixSpeed || 33);
  useEffect(() => { setLocalSpeed(appSettings?.matrixSpeed || 33); }, [appSettings?.matrixSpeed]);
  const tr = getTranslator(language);

  return (
    <div className="w-full flex flex-col gap-4 mt-2">
      <div className={`flex items-center justify-between p-3 rounded-xl border ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#1A1A25] border-[#2A2A3A]'}`}>
        <span className="text-[10px] font-bold uppercase text-[#10B981]">{tr('تفعيل الماتريكس', 'ENABLE MATRIX', 'ACTIVAR MATRIX')}</span>
        <IOSSwitch checked={appSettings.matrixRain} onChange={(val) => { updateSettings({ matrixRain: val }); toast.success(val ? tr("تم تشغيل الماتريكس", "Matrix Enabled", "Matrix Activada") : tr("تم إيقاف الماتريكس", "Matrix Disabled", "Matrix Desactivada")); }} />
      </div>

      <div className="space-y-2">
        <style dangerouslySetInnerHTML={{__html: `
          .range-hide-cursor::-webkit-slider-thumb { cursor: none !important; }
          .range-hide-cursor::-moz-range-thumb { cursor: none !important; }
        `}} />
        <div className="flex justify-between items-center"><span className="text-[10px] font-bold uppercase text-gray-500">{tr('سرعة الهطول', 'RAIN SPEED', 'VELOCIDAD DE LLUVIA')}</span><span className="text-[10px] font-mono">{localSpeed}ms</span></div>
        <input type="range" min="10" max="100" value={110 - localSpeed} onChange={(e) => { const v = 110 - Number(e.target.value); setLocalSpeed(v); updateSettings({ matrixSpeed: v }); }} onWheel={(e) => { const step = 5; let newVal = e.deltaY > 0 ? (110 - localSpeed) - step : (110 - localSpeed) + step; const v = 110 - Math.max(10, Math.min(100, newVal)); setLocalSpeed(v); updateSettings({ matrixSpeed: v }); }} className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-none accent-[#10B981] range-hide-cursor" />
      </div>

      <div className={`flex items-center justify-between p-3 rounded-xl border ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#1A1A25] border-[#2A2A3A]'}`}>
        <span className="text-[10px] font-bold uppercase text-gray-500">{tr('إدراج رموز وحروف', 'SYMBOLS & LETTERS', 'SÍMBOLOS Y LETRAS')}</span>
        <IOSSwitch checked={appSettings.matrixSymbols} onChange={(val) => updateSettings({ matrixSymbols: val })} />
      </div>

      <div className="space-y-2">
        <span className="text-[10px] font-bold uppercase text-gray-500">{tr('لون الأرقام', 'NUMBERS COLOR', 'COLOR DE NÚMEROS')}</span>
        <div className="flex gap-2">
          {['#10B981', '#6C63FF', '#F43F5E', '#3B82F6', '#F59E0B'].map(c => <button key={c} onClick={() => updateSettings({ matrixColor: c })} className={`w-8 h-8 rounded-full border-2 transition-all cursor-none ${appSettings.matrixColor === c ? 'scale-110 border-white shadow-lg' : 'border-transparent opacity-50 hover:opacity-100'}`} style={{ backgroundColor: c, boxShadow: appSettings.matrixColor === c ? `0 0 15px ${c}` : 'none' }} />)}
        </div>
      </div>
    </div>
  );
}
