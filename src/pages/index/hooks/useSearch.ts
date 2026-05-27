import { useState, useEffect } from "react";

export function useSearch(allTools: any[], favorites: string[], appSettings: any) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    const handleOpenSearch = () => setSearchOpen(true);
    
    document.addEventListener("keydown", down);
    window.addEventListener("open_search", handleOpenSearch);
    return () => { document.removeEventListener("keydown", down); window.removeEventListener("open_search", handleOpenSearch); };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      console.group("🔍 [نظام البحث] تم فتح نافذة الأوامر السريعة");
      console.table(allTools.map(t => ({ ID: t.id, Title: t.title })));
      console.log("⭐ المفضلة:", favorites);
      console.log("⚙️ الإعدادات الحالية:", appSettings);
      console.groupEnd();
    }
  }, [searchOpen, allTools, favorites, appSettings]);

  return { searchOpen, setSearchOpen };
}