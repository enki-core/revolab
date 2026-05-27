import { useState, useEffect, useMemo } from "react";

export function useSmartOrder(activeCategory: string, allTools: any[], favorites: string[], toolsOrder: Record<string, string[]>) {
  const [localToolsOrder, setLocalToolsOrder] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem('revo_tools_order');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return toolsOrder || {};
  });

  useEffect(() => {
    if (Object.keys(localToolsOrder).length > 0) {
      localStorage.setItem('revo_tools_order', JSON.stringify(localToolsOrder));
    }
  }, [localToolsOrder]);

  const { displayedTools, toolOrders } = useMemo(() => {
    const currentTools = activeCategory === 'favorites' 
      ? (allTools || []).filter(t => favorites.includes(t.id) && t.id !== 'AboutUsContent') 
      : activeCategory === 'about-us' ? [] : (allTools || []).filter(t => t.category === activeCategory);

    const savedOrder = localToolsOrder[activeCategory] || [];
    const orders: Record<string, number> = {};
    const sortedCopy = [...currentTools].sort((a, b) => {
      const indexA = savedOrder.indexOf(a.id); const indexB = savedOrder.indexOf(b.id);
      if (indexA === -1 && indexB === -1) return 0; if (indexA === -1) return 1; if (indexB === -1) return -1; return indexA - indexB;
    });
    sortedCopy.forEach((t, i) => { orders[t.id] = i; });
    return { displayedTools: currentTools, toolOrders: orders };
  }, [activeCategory, allTools, favorites, localToolsOrder]);

  return { displayedTools, toolOrders };
}