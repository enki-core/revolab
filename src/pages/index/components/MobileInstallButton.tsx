import React from "react";
import { Download } from "lucide-react";
import { SleekTooltip } from "./SleekTooltip";

export function MobileInstallButton({ isLight, tr, installPrompt, handleInstall }: any) {
  // إخفاء الزر تماماً إذا كان المتصفح لا يدعم التثبيت المباشر (مثل الكمبيوتر تماماً)
  if (!installPrompt) return null;

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (handleInstall) {
      await handleInstall();
    }
  };

  return (
    <SleekTooltip text={tr("تثبيت التطبيق", "Install App", "Instalar App")} isLight={isLight}>
      <button onClick={handleClick} className={`mobile-glass-card !px-3 !py-2 flex items-center gap-1.5 !rounded-[calc(var(--global-radius)*0.5)] shadow-[0_0_20px_rgba(99,102,241,0.2)] ${isLight ? 'text-indigo-600' : 'text-indigo-400'} active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-4 ${isLight ? 'focus-visible:ring-offset-[#f3f4f6]' : 'focus-visible:ring-offset-[#050507]'}`}>
        <Download size={18} strokeWidth={2} />
        <span className="text-[10px] font-bold">{tr('تثبيت', 'Install', 'Instalar')}</span>
      </button>
    </SleekTooltip>
  );
}
