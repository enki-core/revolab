import { useEffect } from 'react';
import { SceneObject } from './types';

export function usePainterEffects(
  staticCanvasRef: React.RefObject<HTMLCanvasElement>,
  activeCanvasRef: React.RefObject<HTMLCanvasElement>,
  containerRef: React.RefObject<HTMLDivElement>,
  redraw: any,
  historyRef: React.MutableRefObject<SceneObject[][]>,
  historyStepRef: React.MutableRefObject<number>,
  isSpacePressed: React.MutableRefObject<boolean>,
  lastStepRef: React.MutableRefObject<number>
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!staticCanvasRef.current || !activeCanvasRef.current || !container) return;
    const handleResize = () => {
      const rect = container.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      [staticCanvasRef.current, activeCanvasRef.current].forEach(canvas => {
        if (!canvas) return;
        canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
        canvas.style.width = `${rect.width}px`; canvas.style.height = `${rect.height}px`;
        const ctx = canvas.getContext('2d'); if (ctx) { ctx.scale(dpr, dpr); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
      });
      lastStepRef.current = -1; redraw(historyStepRef.current, historyRef.current);
    };
    const observer = new ResizeObserver(handleResize); observer.observe(container);
    return () => observer.disconnect();
  }, [redraw, historyRef, historyStepRef, lastStepRef, staticCanvasRef, activeCanvasRef, containerRef]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.code === 'Space') isSpacePressed.current = true; };
    const up = (e: KeyboardEvent) => { if (e.code === 'Space') isSpacePressed.current = false; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [isSpacePressed]);
}