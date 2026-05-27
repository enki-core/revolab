import React from "react";
import { Search, Globe, Info } from "lucide-react";
import { SleekTooltip } from "./SleekTooltip";
import MobileSettingsMenu from "../views/MobileSettingsMenu";
import { AboutUsContent } from "../config/toolsConfig";
import { MobileInstallButton } from "./MobileInstallButton";

export function MobileTopBar({
  isLight,
  tr,
  installPrompt,
  handleInstall,
  appSettings,
  currentLang,
  setShowLangMenu,
  onOpenSearch,
  onOpenTool
}: any) {
  return (
    <div className="pt-12 pb-6 px-6 relative z-10 flex justify-end items-center">
      <div className="flex items-center gap-2">
        
        <MobileInstallButton isLight={isLight} tr={tr} installPrompt={installPrompt} handleInstall={handleInstall} />
        
        <MobileSettingsMenu appSettings={appSettings} language={currentLang} />

        <SleekTooltip text={tr("لغة النظام", "System Language", "Idioma del Sistema")} isLight={isLight}>
          <button type="button" onClick={(e) => { e.stopPropagation(); setShowLangMenu(true); }} className={`mobile-glass-card !p-3 !aspect-square !rounded-[calc(var(--global-radius)*0.5)] shadow-[0_0_20px_rgba(0,0,0,0.1)] active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-4 ${isLight ? 'focus-visible:ring-offset-[#f3f4f6]' : 'focus-visible:ring-offset-[#050507]'}`}><Globe size={22} strokeWidth={1.5} className={isLight ? 'text-gray-700' : 'text-gray-300'} /></button>
        </SleekTooltip>

        <SleekTooltip text={tr("بحث سريع", "Quick Search", "Búsqueda Rápida")} isLight={isLight}>
          <button onClick={() => onOpenSearch?.()} className={`mobile-glass-card !p-3 !aspect-square !rounded-[calc(var(--global-radius)*0.5)] shadow-[0_0_20px_rgba(0,0,0,0.1)] active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-4 ${isLight ? 'focus-visible:ring-offset-[#f3f4f6]' : 'focus-visible:ring-offset-[#050507]'}`}><Search size={22} strokeWidth={1.5} className={isLight ? 'text-gray-700' : 'text-gray-300'} /></button>
        </SleekTooltip>
        <SleekTooltip text={tr("حول النظام", "About System", "Acerca del Sistema")} isLight={isLight}>
          <button onClick={() => onOpenTool({ id: 'AboutUsContent', title: tr("من نحن", "About Us", "Sobre Nosotros"), comp: <AboutUsContent language={currentLang} />, color: "#6366f1" })} className={`mobile-glass-card !p-3 !aspect-square !rounded-[calc(var(--global-radius)*0.5)] shadow-[0_0_20px_rgba(99,102,241,0.2)] active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-4 ${isLight ? 'focus-visible:ring-offset-[#f3f4f6]' : 'focus-visible:ring-offset-[#050507]'}`}><Info size={28} strokeWidth={1.5} className="text-indigo-400" /></button>
        </SleekTooltip>
      </div>
    </div>
  );
}
