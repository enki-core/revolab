import React, { useMemo } from "react";
import { useIsMobile } from "../shared/hooks";
import { getTools, AboutUsContent } from "../config/toolsConfig";
import { MiniDashboard } from "./MiniDashboard";
import { MobileView } from "./MobileView";
import { DesktopView } from "./DesktopView";
import { SearchCommandPalette } from "../components/SearchCommandPalette";
import { useAppSettings } from "../hooks/useAppSettings";
import { useLanguage } from "../hooks/useLanguage";
import { useFavorites } from "../hooks/useFavorites";
import { useToolsOrder } from "../hooks/useToolsOrder";
import { useMouseParallax } from "../hooks/useMouseParallax";
import { useSearch } from "../hooks/useSearch";
import { useToolNavigation } from "../hooks/useToolNavigation";
import { useCategory } from "../hooks/useCategory";
import { useCookieConsent } from "../hooks/useCookieConsent";


export default function CyberDashboard() {
  const isMobile = useIsMobile();

  const { appSettings } = useAppSettings();
  const { language, setLanguage } = useLanguage();
  const { favorites, toggleFavorite } = useFavorites();
  const { toolsOrder, handleSwapTools } = useToolsOrder(favorites);
  const { bgXSpring, bgYSpring } = useMouseParallax();

  const allTools = useMemo(() => {
    let arr: any[] = [];
    ['Day-tools', 'Security', 'MediaTools', 'convert', 'Network', 'games'].forEach(c => { 
      arr.push(...getTools(c)); 
    });
    arr.push({ id: 'AboutUsContent', title: 'من نحن', comp: <AboutUsContent /> });
    return arr;
  }, []);

  const { mode, tool, activeToolObj, handleOpenTool, handleCloseTool } = useToolNavigation(allTools);
  const { activeCategory, slideDir, handleCategoryChange } = useCategory(allTools, handleOpenTool);
  const { cookieConsent, acceptCookies, secondsLeft } = useCookieConsent(activeCategory);
  const { searchOpen, setSearchOpen } = useSearch(allTools, favorites, appSettings);

  if (mode === "mini") {
    return <MiniDashboard tool={tool} appSettings={appSettings} activeToolObj={activeToolObj} />;
  }

  return (
    <React.Suspense fallback={<div className="fixed inset-0 bg-[#050508] flex items-center justify-center text-indigo-500 font-black">جاري التحميل...</div>}>
      <SearchCommandPalette searchOpen={searchOpen} setSearchOpen={setSearchOpen} appSettings={appSettings} allTools={allTools} handleOpenTool={handleOpenTool} />
      {isMobile ? (
        <MobileView
          appSettings={appSettings}
          cookieConsent={cookieConsent}
          acceptCookies={acceptCookies}
          secondsLeft={secondsLeft}
          activeCategory={activeCategory}
          handleCategoryChange={handleCategoryChange}
          activeToolObj={activeToolObj}
          handleOpenTool={handleOpenTool}
          handleCloseTool={handleCloseTool}
          allTools={allTools}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          toolsOrder={toolsOrder}
          handleSwapTools={handleSwapTools}
          onOpenSearch={() => setSearchOpen(true)}
          language={language}
          setLanguage={setLanguage}
        />
      ) : (
        <DesktopView
          appSettings={appSettings}
          activeToolObj={activeToolObj}
          activeCategory={activeCategory}
          cookieConsent={cookieConsent}
          acceptCookies={acceptCookies}
          secondsLeft={secondsLeft}
          handleCategoryChange={handleCategoryChange}
          handleOpenTool={handleOpenTool}
          handleCloseTool={handleCloseTool}
          slideDir={slideDir}
          bgXSpring={bgXSpring}
          bgYSpring={bgYSpring}
          allTools={allTools}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          toolsOrder={toolsOrder}
          handleSwapTools={handleSwapTools}
          onOpenSearch={() => setSearchOpen(true)}
          language={language}
          setLanguage={setLanguage}
        />
      )}
    </React.Suspense>
  );
}
