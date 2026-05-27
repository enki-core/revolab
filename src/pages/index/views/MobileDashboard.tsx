import React, { Suspense, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useMotionTemplate } from "framer-motion";
import { Zap, ChevronRight, Info, Star, X, Download, Search, Globe, Check } from "lucide-react";
import { getMobileStyles, navItems, getTools, AboutUsContent } from "../config/toolsConfig";
import { BentoCard, SleekTooltip } from "../dashboard/BentoCard";
import { useIsTouchDevice } from "@/pages/index/shared/hooks";
import MobileSettingsMenu from "./MobileSettingsMenu";
import { MobileCategoryContent } from "../components/MobileCategoryContent";
import { MobileBottomNav } from "../components/MobileBottomNav";
import { MobileToolModal } from "../components/MobileToolModal";
import { MobileLangMenu } from "../components/MobileLangMenu";
import { MobileInfoDrawer } from "../components/MobileInfoDrawer";
import { MobileSplashScreen } from "../components/MobileSplashScreen";
import { MobileTopBar } from "../components/MobileTopBar";
import { ShareModal } from "../components/ShareModal";
import { useInstallPrompt } from "../hooks/useInstallPrompt";
import { useSmartOrder } from "../hooks/useSmartOrder";
import { useSwipeGestures } from "../hooks/useSwipeGestures";
import { getTranslator } from "../utils/translator";
import { ToolContextMenu } from "../components/ToolContextMenu";

export function MobileDashboard({ 
  activeCategory, setActiveCategory, activeTool, onOpenTool, onCloseTool,
  allTools, favorites, toggleFavorite, isLight, disableCustomCursor, toolsOrder = {}, handleSwapTools,
  onOpenSearch, language, setLanguage, appSettings
}: { 
  activeCategory: string, setActiveCategory: (c: string) => void, activeTool: any,
  onOpenTool: (t: any) => void, onCloseTool: () => void, allTools: any[],
  favorites: string[], toggleFavorite: (id: string, e?: React.MouseEvent) => void,
  isLight: boolean, disableCustomCursor: boolean,
  toolsOrder: Record<string, string[]>, handleSwapTools: (id1: string, id2: string, category: string) => void,
  onOpenSearch?: () => void,
  language?: string, setLanguage?: (lang: string) => void,
  appSettings?: any
}) {
  const currentLang = language || 'ar';
  const tr = getTranslator(currentLang);

  const [showSplash, setShowSplash] = React.useState(true);
  const [infoTool, setInfoTool] = React.useState<any>(null);
  const [showLangMenu, setShowLangMenu] = React.useState(false);
  const [contextMenu, setContextMenu] = React.useState<any>(null);
  const [shareTool, setShareTool] = React.useState<any>(null);

  const { installPrompt, handleInstall } = useInstallPrompt();

  React.useEffect(() => {
    const hideSplash = () => requestAnimationFrame(() => setShowSplash(false));
    if (document.readyState === 'complete') hideSplash();
    else { window.addEventListener('load', hideSplash); return () => window.removeEventListener('load', hideSplash); }
  }, []);

  const { onTouchStart, onTouchMove, onTouchEndEvent } = useSwipeGestures(onCloseTool);

  React.useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  const handleContextMenu = React.useCallback((e: any, tool: any) => {
    e.preventDefault();
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || window.innerWidth / 2;
    const clientY = e.clientY || (e.touches && e.touches[0].clientY) || window.innerHeight / 2;
    setContextMenu({ x: Math.min(clientX, window.innerWidth - 220), y: Math.min(clientY, window.innerHeight - 280), tool });
  }, []);

  // الحفظ التلقائي والفوري في اللوكال ستوراج لضمان عدم ضياع الترتيب والمفضلة أبداً
  React.useEffect(() => {
    if (favorites.length > 0) localStorage.setItem('revo_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const { displayedTools, toolOrders } = useSmartOrder(activeCategory, allTools, favorites, toolsOrder);

  const handleDrag = useCallback((e: any, info: any, draggedId: string, isDragEnd: boolean = false) => {
    // تأثير بصري فقط بدون وظائف السحب والإفلات
  }, []);

  return (
    <>
      <style>{`
        :root { --global-radius: 24px; }
        ${getMobileStyles(isLight, disableCustomCursor)}
        
        /* Custom Scrollbars: المخفية والأنيقة */
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: transparent; border-radius: 10px; transition: background 0.3s; }
        *:hover::-webkit-scrollbar-thumb { background: ${isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.15)'}; }
        ::-webkit-scrollbar-thumb:hover { background: ${isLight ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.3)'} !important; }
        .custom-scrollbar { scrollbar-width: thin; scrollbar-color: ${isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.15)'} transparent; }
        
        /* استمرارية مؤشر السحب (Cursor Consistency) */
        body.is-dragging, body.is-dragging * { cursor: grabbing !important; }
        
        /* إيقاف الـ content-visibility لأنه يسبب أخطاء في حساب أبعاد الشبكة أثناء السحب (Layout Shift Bugs) */
        .mobile-bento-container > div {
          will-change: transform, opacity;
          transition: filter 0.1s ease, opacity 0.1s ease; /* سرعة فورية */
        }
        
        /* أسلوب الشفافية الخفيف للويندوز أثناء السحب دون ذبذبة */
        body.is-dragging .mobile-bento-container > div:not(:has(.is-dragging-card)) {
          opacity: 0.6 !important;
          transition: opacity 0.05s ease;
        }
        
        /* إخفاء شريط التمرير للتبويبات العلوية مع الحفاظ على إمكانية التمرير باللمس */
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      
      <AnimatePresence>
        {showSplash && (
          <MobileSplashScreen isLight={isLight} tr={tr} />
        )}
      </AnimatePresence>

      {!showSplash && (
      <div className={`mobile-ambient-bg ${isLight ? 'mesh-bg-light' : 'mesh-bg-dark'} overflow-x-hidden select-none min-h-screen relative`} dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
            <MobileTopBar isLight={isLight} tr={tr} installPrompt={installPrompt} handleInstall={handleInstall} appSettings={appSettings} currentLang={currentLang} setShowLangMenu={setShowLangMenu} onOpenSearch={onOpenSearch} onOpenTool={onOpenTool} />
            
        {/* شبكة متجاوبة توزع البطاقات بالتساوي كـ مربعات متطابقة تماماً تملأ المساحة بانتظام */}
        <motion.div key={activeCategory} initial="hidden" animate="show" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.02, delayChildren: 0.02 } } }} className="mobile-bento-container grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 sm:gap-6 md:gap-8 px-5 sm:px-8 pb-36 pt-2 max-w-[1200px] mx-auto w-full content-start min-h-[75vh]">
          <MobileCategoryContent key={`cat-${activeCategory}`} activeCategory={activeCategory} displayedTools={displayedTools} toolOrders={toolOrders} isLight={isLight} favorites={favorites} onOpenTool={onOpenTool} toggleFavorite={toggleFavorite} handleDrag={handleDrag} language={currentLang} handleContextMenu={handleContextMenu} />
        </motion.div>

        {/* شريط التبويبات العائم (Floating Glass Dock) */}
        <AnimatePresence>
          {!activeTool && (
            <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} className="fixed bottom-6 left-0 right-0 z-[100] w-full pointer-events-none flex justify-center px-4">
              <div className="max-w-full overflow-x-auto hide-scrollbar pointer-events-auto rounded-[2.5rem]">
                <MobileBottomNav activeCategory={activeCategory} setActiveCategory={setActiveCategory} isLight={isLight} tr={tr} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
          </div>
      )}
      
      <MobileToolModal activeTool={activeTool} showSplash={showSplash} isLight={isLight} onCloseTool={onCloseTool} onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEndEvent={onTouchEndEvent} tr={tr} />

      <MobileInfoDrawer infoTool={infoTool} setInfoTool={setInfoTool} isLight={isLight} tr={tr} />
      <MobileLangMenu showLangMenu={showLangMenu} setShowLangMenu={setShowLangMenu} language={currentLang} setLanguage={setLanguage} isLight={isLight} tr={tr} />

      <AnimatePresence>
        {contextMenu && (
          <ToolContextMenu
            contextMenu={contextMenu}
            setContextMenu={setContextMenu}
            isLight={isLight}
            isFavorite={favorites.includes(contextMenu.tool.id)}
            handleToggleFav={(e: any) => toggleFavorite(contextMenu.tool.id, e)}
            handleClick={() => onOpenTool(contextMenu.tool)}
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
    </>
  );
}
