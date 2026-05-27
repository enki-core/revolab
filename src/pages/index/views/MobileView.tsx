import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MobileDashboard } from "./MobileDashboard";
import { MobileCookieBanner } from "../shared/CookieBanner";
import Footer from "../../../components/Footer"; // Import the new Footer

interface MobileViewProps {
  appSettings: any;
  cookieConsent: boolean;
  acceptCookies: () => void;
  activeCategory: string;
  handleCategoryChange: (id: string) => void;
  activeToolObj: any;
  handleOpenTool: (t: any) => void;
  handleCloseTool: () => void;
  allTools: any[];
  favorites: string[];
  toggleFavorite: (id: string, e?: React.MouseEvent) => void;
  toolsOrder: Record<string, string[]>;
  handleSwapTools: (id1: string, id2: string, category: string) => void;
  onOpenSearch: () => void;
  language: string;
  setLanguage?: (lang: string) => void;
}

export function MobileView({
  appSettings, cookieConsent, acceptCookies, secondsLeft, activeCategory, handleCategoryChange,
  activeToolObj, handleOpenTool, handleCloseTool, allTools,
  favorites, toggleFavorite, toolsOrder, handleSwapTools, onOpenSearch, language, setLanguage }: MobileViewProps & { secondsLeft: number }) {
  const isLight = appSettings?.theme === 'light';
  const favs = favorites || [];
  return (
    <>
      <AnimatePresence>
        {!cookieConsent && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-xl px-4">
              <motion.div initial={{ y: 50, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0, scale: 0.9 }} className="w-full max-w-[340px] rounded-[2rem] bg-[#0D0D12] border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,1)] mt-6 overflow-hidden">
              <MobileCookieBanner acceptCookies={acceptCookies} isLight={isLight} secondsLeft={secondsLeft} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <MobileDashboard 
        activeCategory={activeCategory} setActiveCategory={handleCategoryChange} 
        activeTool={activeToolObj} onOpenTool={handleOpenTool} onCloseTool={handleCloseTool} 
        allTools={allTools} favorites={favs} toggleFavorite={toggleFavorite} isLight={isLight} disableCustomCursor={appSettings?.cursorShape === 'none'}
        toolsOrder={toolsOrder} handleSwapTools={handleSwapTools}
        onOpenSearch={onOpenSearch}
        language={language}
        setLanguage={setLanguage}
        appSettings={appSettings}
      />
      <Footer />
    </>
  );
}
