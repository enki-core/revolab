import { useState, useCallback } from "react";
import { getTools } from "./toolsConfig";

export function useToolsOrder(favorites: string[]) {
  const [toolsOrder, setToolsOrder] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem('revo_tools_order');
    return saved ? JSON.parse(saved) : {};
  });

  const handleSwapTools = useCallback((id1: string, id2: string, category: string) => {
    if (id1 === id2) return;
    setToolsOrder(prev => {
      const categoryTools = category === 'favorites' ? favorites : getTools(category).map(t => t.id);
      const currentOrder = prev[category] || categoryTools;
      const fullOrder = [...new Set([...currentOrder, ...categoryTools])]; 
      const idx1 = fullOrder.indexOf(id1);
      const idx2 = fullOrder.indexOf(id2);
      if (idx1 !== -1 && idx2 !== -1 && idx1 !== idx2) {
        const newOrder = [...fullOrder];
        newOrder[idx1] = id2;
        newOrder[idx2] = id1;
        const next = { ...prev, [category]: newOrder };
        localStorage.setItem('revo_tools_order', JSON.stringify(next));
        return next;
      }
      return prev;
    });
  }, [favorites]);

  return { toolsOrder, handleSwapTools };
}