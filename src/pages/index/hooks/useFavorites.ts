import React, { useState, useEffect, useCallback } from "react";

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('revo_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => { localStorage.setItem('revo_favorites', JSON.stringify(favorites)); }, [favorites]);

  const toggleFavorite = useCallback((id: string, e?: React.MouseEvent) => {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  }, []);

  return { favorites, toggleFavorite };
}