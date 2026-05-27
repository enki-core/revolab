import { useState, useEffect, useCallback } from "react";
import { getCookie, setCookie } from "../shared/utils";
import { CATEGORIES } from "../utils/categories";

export function useCategory(allTools: any[], handleOpenTool: (t: any) => void) {
  const [activeCategory, setActiveCategory] = useState<string>('Day-tools');
  const [slideDir, setSlideDir] = useState(0);

  useEffect(() => {
    const savedTab = getCookie('revo_active_tab');
    if (savedTab && savedTab !== 'about-us' && CATEGORIES.find((c: any) => c.id === savedTab)) {
      setActiveCategory(savedTab);
    }
  }, []);

  const handleCategoryChange = useCallback((id: string) => {
    if (id === 'about-us') {
      const aboutUsTool = allTools.find((t: any) => t.id === 'AboutUsContent');
      if (aboutUsTool) handleOpenTool(aboutUsTool);
      return;
    }
    const oldIndex = CATEGORIES.findIndex((c: any) => c.id === activeCategory);
    const newIndex = CATEGORIES.findIndex((c: any) => c.id === id);
    setSlideDir(newIndex > oldIndex ? 1 : -1);
    setActiveCategory(id);
    setCookie('revo_active_tab', id, 30);
  }, [activeCategory, allTools, handleOpenTool]);

  return { activeCategory, slideDir, handleCategoryChange };
}