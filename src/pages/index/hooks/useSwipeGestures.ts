import { useRef, useCallback } from "react";

export function useSwipeGestures(onSwipeAction: () => void, minSwipeDistance: number = 80) {
  const touchStartRef = useRef<number | null>(null);
  const touchEndRef = useRef<number | null>(null);

  const onTouchStart = useCallback((e: React.TouchEvent) => { 
    touchEndRef.current = null; 
    touchStartRef.current = e.targetTouches[0].clientX; 
  }, []);
  
  const onTouchMove = useCallback((e: React.TouchEvent) => { 
    touchEndRef.current = e.targetTouches[0].clientX; 
  }, []);
  
  const onTouchEndEvent = useCallback(() => {
    if (!touchStartRef.current || !touchEndRef.current) return;
    if (touchEndRef.current - touchStartRef.current > minSwipeDistance) onSwipeAction();
  }, [onSwipeAction, minSwipeDistance]);

  return { onTouchStart, onTouchMove, onTouchEndEvent };
}