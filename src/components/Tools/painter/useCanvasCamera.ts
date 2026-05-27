import { useState, useRef } from 'react';

export function useCanvasCamera(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const touchState = useRef({ isPanning: false, startDist: 0, startScale: 1, startX: 0, startY: 0, startPanX: 0, startPanY: 0 });

  const scaleRef = useRef(scale);
  const panRef = useRef(pan);
  scaleRef.current = scale;
  panRef.current = pan;

  const getCoordinates = (e: React.PointerEvent<HTMLDivElement> | PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left - panRef.current.x) / scaleRef.current, y: (e.clientY - rect.top - panRef.current.y) / scaleRef.current };
  };

  const resetCamera = () => { setScale(1); setPan({ x: 0, y: 0 }); };
  return { scale, setScale, pan, setPan, touchState, getCoordinates, resetCamera };
}