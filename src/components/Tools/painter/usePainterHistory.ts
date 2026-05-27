import { useState, useRef, useEffect } from 'react';
import { SceneObject, STORAGE_KEY } from './types';
import { generateRenderPaths } from './PainterRender';

export function usePainterHistory() {
  const getInitial = () => {
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (!s) return { h: [], s: -1 };
      const p = JSON.parse(s);
      let snap = p.currentSnapshot || (p.history ? p.history[p.historyStep] : null) || [];
      // Regenerate jitter cache on load as it's not persisted
      if (snap.length > 0) snap = snap.map((o: SceneObject) => ({ ...o, renderPaths: generateRenderPaths(o) }));
      return snap.length > 0 ? { h: [snap], s: 0 } : { h: [], s: -1 };
    } catch { return { h: [], s: -1 }; }
  };

  const init = getInitial();
  const [history, setHistory] = useState<SceneObject[][]>(init.h);
  const [historyStep, setHistoryStep] = useState<number>(init.s);

  const historyRef = useRef(history), historyStepRef = useRef(historyStep);
  useEffect(() => {
    historyRef.current = history; historyStepRef.current = historyStep;
    try {
      // Strip renderPaths (jitter cache) before saving to avoid bloating localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ currentSnapshot: history[historyStep] || [] }, (key, value) => key === 'renderPaths' ? undefined : value));
    } catch (e) { console.warn('LocalStorage save failed:', e); }
  }, [history, historyStep]);

  const undo = () => historyStep <= 0 ? (historyStep === 0 && setHistoryStep(-1)) : setHistoryStep(s => s - 1);
  const redo = () => historyStep < history.length - 1 && setHistoryStep(s => s + 1);
  return { history, setHistory, historyStep, setHistoryStep, historyRef, historyStepRef, undo, redo };
}