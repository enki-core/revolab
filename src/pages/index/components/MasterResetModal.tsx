import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { AlertTriangle, Check } from "lucide-react";

export function MasterResetModal({ onClose, onConfirm, isLight, isConfirmed, setIsConfirmed, tr }: any) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const content = (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 pointer-events-auto" onClick={(e) => e.stopPropagation()} dir="rtl">
      <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className={`p-6 sm:p-8 rounded-[2rem] max-w-md w-full shadow-2xl ${isLight ? 'bg-white border-gray-200' : 'bg-[#15151A] border-white/10'} border flex flex-col items-center text-center relative overflow-hidden pointer-events-auto`}>
        <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />
        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-5 text-red-500 relative">
          <div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping" style={{ animationDuration: '2s' }} />
          <AlertTriangle size={36} />
        </div>
        <h2 className={`text-2xl font-black mb-3 ${isLight ? 'text-gray-900' : 'text-white'}`}>{tr('تأكيد الحذف الشامل', 'Confirm Master Reset', 'Confirmar Reinicio Maestro')}</h2>
        <p className={`text-sm mb-6 leading-relaxed ${isLight ? 'text-gray-600' : 'text-gray-400'}`} dangerouslySetInnerHTML={{__html: tr('هذا الإجراء سيقوم بمسح <strong>جميع البيانات</strong> من المتصفح، بما في ذلك المفضلة وتخصيصات النظام.', 'This will wipe <strong>ALL DATA</strong> including favorites and settings.', 'Esto borrará <strong>TODOS LOS DATOS</strong> incluyendo favoritos y ajustes.')}}>
        </p>
        
        <button type="button" onClick={() => setIsConfirmed(!isConfirmed)} className={`flex items-center gap-3 w-full p-4 mb-6 rounded-2xl cursor-pointer border transition-all active:scale-95 outline-none pointer-events-auto ${isConfirmed ? (isLight ? 'bg-red-50 border-red-200' : 'bg-red-500/10 border-red-500/30') : (isLight ? 'bg-gray-50 border-gray-200 hover:bg-gray-100' : 'bg-white/5 border-white/10 hover:bg-white/10')}`}>
          <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isConfirmed ? 'bg-red-500 border-red-500' : (isLight ? 'border-gray-300 bg-white' : 'border-gray-600 bg-black/20')}`}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: isConfirmed ? 1 : 0 }}><Check size={14} className="text-white" strokeWidth={3} /></motion.div>
          </div>
          <span className={`text-sm font-bold select-none ${isConfirmed ? 'text-red-500' : (isLight ? 'text-gray-700' : 'text-gray-300')}`}>{tr('أعي تماماً المخاطر وأوافق على الحذف', 'I understand and agree to wipe', 'Entiendo y acepto borrar todo')}</span>
        </button>

        <div className="flex gap-3 w-full">
          <button onClick={onClose} className={`flex-1 py-3.5 rounded-xl font-bold transition-all active:scale-95 ${isLight ? 'bg-gray-100 hover:bg-gray-200 text-gray-800' : 'bg-white/5 hover:bg-white/10 text-white'}`}>{tr('تراجع بأمان', 'Cancel Safely', 'Cancelar seguro')}</button>
          <button onClick={onConfirm} disabled={!isConfirmed} className={`flex-1 py-3.5 rounded-xl font-bold transition-all ${isConfirmed ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] active:scale-95' : 'bg-gray-300 border border-gray-300 text-gray-400 cursor-not-allowed opacity-50'}`}>{tr('حذف نهائي', 'Erase Forever', 'Borrar para siempre')}</button>
        </div>
      </motion.div>
    </div>
  );

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(content, document.body);
}
