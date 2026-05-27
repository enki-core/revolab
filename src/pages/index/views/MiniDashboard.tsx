import { Suspense } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import CustomCursor from "./CustomCursor";
import { getMobileStyles } from "../config/toolsConfig";
import { getTranslator } from "../utils/translator";

interface MiniDashboardProps {
  tool: string | null;
  appSettings: any;
  activeToolObj: any;
}

export function MiniDashboard({ tool, appSettings, activeToolObj }: MiniDashboardProps) {
  const isLight = appSettings?.theme === 'light';
  const language = typeof window !== 'undefined' ? localStorage.getItem('revo_language') || 'ar' : 'ar';
  const tr = getTranslator(language);

  return (
    <div className={`min-h-screen ${isLight ? 'mesh-bg-light' : 'mesh-bg-dark'} flex items-center justify-center p-0 overflow-hidden`} dir="rtl">
      <style dangerouslySetInnerHTML={{__html: getMobileStyles(isLight, appSettings?.cursorShape === 'none')}} />
      {appSettings.cursorShape !== 'none' && <CustomCursor appSettings={appSettings} activeColor={activeToolObj?.color} isLight={isLight} />}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full h-full flex items-center justify-center p-4">
        <Suspense fallback={<Loader2 className="animate-spin text-[#6C63FF]" size={40} />}>
          {activeToolObj?.comp}
        </Suspense>
        <button onClick={() => window.location.href = "/"} className="fixed bottom-4 opacity-5 hover:opacity-100 transition-opacity text-[8px] text-gray-700 uppercase tracking-[0.5em]">{tr('إغلاق النظام', 'CLOSE SYSTEM', 'CERRAR SISTEMA')}</button>
      </motion.div>
    </div>
  );
}
