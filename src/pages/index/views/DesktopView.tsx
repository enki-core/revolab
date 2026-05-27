import { useEffect, useMemo, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CustomCursor from "./CustomCursor";
import MatrixRain from "./MatrixRain";
import { CinematicBackground } from "../theme/CinematicBackground";
import { DesktopCookieBanner } from "../shared/CookieBanner";
import { DesktopHUD } from "../dashboard/DesktopHUD";
import { SystemStatus } from "../dashboard/SystemStatus";
import { CATEGORIES, getCategoryColor } from "../utils/categories";
import { getTools, getMobileStyles, AboutUsContent, navItems } from "../config/toolsConfig";
import { DesktopCategoryContent } from "../components/DesktopCategoryContent";
import { DesktopToolModal } from "../components/DesktopToolModal";
import { useSmartOrder } from "../hooks/useSmartOrder";
import { getTranslator } from "../utils/translator";
import { ToolContextMenu } from "../components/ToolContextMenu";
import Footer from "../../../components/Footer"; // Import the new Footer
import { ShareModal } from "../components/ShareModal";

interface DesktopViewProps {
  appSettings: any;
  activeToolObj: any;
  activeCategory: string;
  cookieConsent: boolean;
  acceptCookies: () => void;
  handleCategoryChange: (id: string) => void;
  handleOpenTool: (t: any) => void;
  handleCloseTool: () => void;
  slideDir: number;
  bgXSpring: any;
  bgYSpring: any;
  allTools: any[];
  favorites: string[];
  toggleFavorite: (id: string, e?: React.MouseEvent) => void;
  toolsOrder: Record<string, string[]>;
  handleSwapTools: (id1: string, id2: string, category: string) => void;
  onOpenSearch: () => void;
  language: string;
  setLanguage?: (lang: string) => void;
}

export function DesktopView({
  appSettings, activeToolObj, activeCategory, cookieConsent, acceptCookies, secondsLeft,
  handleCategoryChange, handleOpenTool, handleCloseTool, slideDir, bgXSpring, bgYSpring,
  allTools, favorites, toggleFavorite, toolsOrder, handleSwapTools, onOpenSearch, language, setLanguage
}: DesktopViewProps & { secondsLeft: number }) {
  const isLight = appSettings.theme === 'light';
  const favs = favorites || [];
  const tr = getTranslator(language);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, tool: any } | null>(null);
  const [shareTool, setShareTool] = useState<any>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeToolObj) {
        handleCloseTool();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeToolObj, handleCloseTool]);

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  const handleContextMenu = useCallback((e: React.MouseEvent, tool: any) => {
    e.preventDefault();
    setContextMenu({ x: Math.min(e.clientX, window.innerWidth - 240), y: Math.min(e.clientY, window.innerHeight - 280), tool });
  }, []);

  const { displayedTools } = useSmartOrder(activeCategory, allTools, favs, toolsOrder);

  const handleDrag = useCallback((e: any, info: any, draggedId: string, isDragEnd: boolean = false) => {
    // تأثير بصري فقط بدون وظائف السحب والإفلات
  }, []);

  const translatedCategories = CATEGORIES.map((c: any) => ({
    ...c,
    label: tr(c.label)
  }));

  return (
    <div className={`min-h-screen ${isLight ? 'mesh-bg-light' : 'mesh-bg-dark'} text-gray-200 relative overflow-x-hidden select-none`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {appSettings.cursorShape !== 'none' && <CustomCursor appSettings={appSettings} activeColor={activeToolObj ? activeToolObj.color : getCategoryColor(activeCategory)} isLight={isLight} />}
      <h1 className="sr-only">{tr("A comprehensive and advanced suite of tools for all your needs")}</h1>
      <style dangerouslySetInnerHTML={{__html: `
        :root { --global-radius: 32px; }
        ${getMobileStyles(isLight, appSettings.cursorShape === 'none')}
      `}} />

      <div className="pointer-events-none fixed inset-0 z-[9999] opacity-[0.03]">
        <svg className="h-full w-full">
          <filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" /></filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>
      </div>

      <DesktopToolModal activeToolObj={activeToolObj} isLight={isLight} handleCloseTool={handleCloseTool} tr={tr} />

      <CinematicBackground bgXSpring={bgXSpring} bgYSpring={bgYSpring} isLight={isLight} />

      <MatrixRain settings={appSettings} />

      <AnimatePresence>
        {!cookieConsent && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-xl px-4"
          >
            <motion.div 
              initial={{ y: 50, opacity: 0, scale: 0.9 }} 
              animate={{ y: 0, opacity: 1, scale: 1 }} 
              exit={{ y: 50, opacity: 0, scale: 0.9 }} 
              className="w-full max-w-[420px] rounded-[2rem] bg-[#0D0D12] border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,1)] overflow-hidden"
            >
              <DesktopCookieBanner acceptCookies={acceptCookies} isLight={false} secondsLeft={secondsLeft} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SystemStatus isLight={isLight} appSettings={appSettings} onOpenSearch={onOpenSearch} language={language} setLanguage={setLanguage} />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[1200px] mx-auto px-4 pt-24 md:pt-32 pb-16 relative z-10 flex flex-col justify-center min-h-[90vh]">
        <AnimatePresence mode="wait" custom={slideDir}>
          <motion.div key={activeCategory} custom={slideDir} variants={{ enter: (dir: number) => ({ x: dir > 0 ? 30 : -30, opacity: 0 }), center: { x: 0, opacity: 1, transition: { type: "spring", damping: 25, stiffness: 300, staggerChildren: 0.04, delayChildren: 0.05 } }, exit: (dir: number) => ({ x: dir < 0 ? 30 : -30, opacity: 0, transition: { duration: 0.2, ease: "easeIn" } }) }} initial="enter" animate="center" exit="exit" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 sm:gap-6 md:gap-8 relative z-10 w-full content-start" style={{ transform: 'translateZ(0)' }}>
            <DesktopCategoryContent activeCategory={activeCategory} displayedTools={displayedTools} isLight={isLight} favs={favs} handleOpenTool={handleOpenTool} toggleFavorite={toggleFavorite} handleDrag={handleDrag} language={language} handleContextMenu={handleContextMenu} />
          </motion.div>
        </AnimatePresence>
        
        <Footer />

      </motion.div>

      <DesktopHUD categories={translatedCategories} activeCategory={activeCategory} onCategoryChange={handleCategoryChange} isLight={isLight} onOpenSearch={onOpenSearch} language={language} />

      <AnimatePresence>
        {contextMenu && (
          <ToolContextMenu
            contextMenu={contextMenu}
            setContextMenu={setContextMenu}
            isLight={isLight}
            isFavorite={favs.includes(contextMenu.tool.id)}
            handleToggleFav={(e: any) => toggleFavorite(contextMenu.tool.id, e)}
            handleClick={() => handleOpenTool(contextMenu.tool)}
            handleShare={() => setShareTool(contextMenu.tool)}
            tr={tr}
          />
        )}
      </AnimatePresence>

      <ShareModal 
        isOpen={!!shareTool} 
        onClose={() => setShareTool(null)} 
        tool={shareTool} 
        isLight={isLight} 
        tr={tr} 
      />
    </div>
  );
}
