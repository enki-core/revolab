import { useState, useRef, useEffect } from 'react';
import { SceneObject, ToolType, Point, GRID_SIZE } from './types';
import { hitTest, getHandleAt, applyTransform, finalizeObj } from './PainterUtils';
import { actionChangeZIndex } from './PainterActions';

let measurementCtx: CanvasRenderingContext2D | null = null;

export function usePainterLogic({
  history, setHistory, historyStep, setHistoryStep, scale, setScale, pan, setPan, touchState, getCoordinates, redraw, isSpacePressed, tr, isLight
}: any) {
  const [isDrawing, setIsDrawing] = useState(false), [tool, setTool] = useState<ToolType>('freedraw'), [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingText, setEditingText] = useState<{ x: number, y: number, value: string } | null>(null), [isHovering, setIsHovering] = useState(false);
  const [color, setInnerColor] = useState(isLight ? '#000000' : '#6C63FF'), [brushSize, setInnerBrushSize] = useState(5), [fillColor, setFillColor] = useState('transparent'), [fillStyle, setFillStyle] = useState<'none' | 'solid' | 'hachure'>('none');
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [marquee, setMarquee] = useState<{ x: number, y: number, width: number, height: number } | null>(null);

  const colorRef = useRef(color), brushSizeRef = useRef(brushSize), fillColorRef = useRef(fillColor), fillStyleRef = useRef(fillStyle);
  const transformRef = useRef<{ type: string; startX: number; startY: number; initialObjs: Map<string, SceneObject>; isFirstMove?: boolean } | null>(null), currentObject = useRef<SceneObject | null>(null), lastPos = useRef<Point>({ x: 0, y: 0 }), activePointers = useRef<Map<number, Point>>(new Map());
  const lastHoverCheck = useRef<number>(0);

  const setColor = (c: string) => { colorRef.current = c; setInnerColor(c); }, setBrushSize = (s: number) => { brushSizeRef.current = s; setInnerBrushSize(s); };
  const updateFill = (color: string, style: 'none' | 'solid' | 'hachure') => { fillColorRef.current = color; fillStyleRef.current = style; setFillColor(color); setFillStyle(style); };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingText) {
        if (e.key === 'Escape') setEditingText(null);
        return;
      }

      if (!e.ctrlKey && !e.metaKey) {
        if (e.key.toLowerCase() === 'v') { setTool('pointer'); return; }
        if (e.key.toLowerCase() === 'e') { setTool('eraser'); return; }
        if (e.key.toLowerCase() === 't') { setTool('text'); return; }
        if (e.key.toLowerCase() === 'b') { setTool('freedraw'); return; }
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        if (selectedIds.length > 0) {
          const snap = history[historyStep] || [];
          const isUngrouping = e.shiftKey;
          const newGroupId = Math.random().toString(36).substr(2, 9);
          
          const nextSnap = snap.map(o => {
            if (selectedIds.includes(o.id)) {
              const newObj = { ...o };
              if (isUngrouping) delete newObj.groupId;
              else newObj.groupId = newGroupId;
              return newObj;
            }
            return o;
          });
          setHistory([...history.slice(0, historyStep + 1), nextSnap]);
          setHistoryStep(historyStep + 1);
        }
        return;
      }

      if (selectedIds.length > 0 && (e.key === 'Delete' || e.key === 'Backspace')) {
        const nextSnap = (history[historyStep] || []).filter(o => !selectedIds.includes(o.id));
        setHistory([...history.slice(0, historyStep + 1), nextSnap]);
        setHistoryStep(historyStep + 1);
        setSelectedIds([]);
        return;
      }

      if (selectedIds.length === 0 || tool !== 'pointer') return;
      if (e.key === '[' || e.key === ']') {
        const dir = e.key === '[' ? (e.shiftKey ? 'back' : 'backward') : (e.shiftKey ? 'front' : 'forward');
        selectedIds.forEach(id => actionChangeZIndex(id, history, historyStep, setHistory, setHistoryStep, dir as any));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, history, historyStep, setHistory, setHistoryStep, editingText, tool, setTool]);

  useEffect(() => {
    if (editingText) setEditingText(null);
  }, [historyStep]);

  const finishTextEditing = (val: string) => {
    if (editingText && val.trim()) {
      const s = brushSizeRef.current * 4;
      if (!measurementCtx) measurementCtx = document.createElement('canvas').getContext('2d');
      if (measurementCtx) measurementCtx.font = `bold ${s}px sans-serif`;
      const w = measurementCtx ? measurementCtx.measureText(val).width : val.length * (s * 0.5);
      const n: SceneObject = { id: Math.random().toString(36).substr(2, 9), type: 'text', points: [], color: colorRef.current, size: s, x: editingText.x, y: editingText.y, width: w, height: s, text: val, angle: 0, fillColor: fillColorRef.current, fillStyle: fillStyleRef.current };
      const nextSnapshot = [...(history[historyStep] || []), n];
      setHistory([...history.slice(0, historyStep + 1), nextSnapshot]); setHistoryStep(historyStep + 1);
    }
    setEditingText(null);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (e.button === 1 || isSpacePressed.current) { setIsDrawing(false); touchState.current.isPanning = true; touchState.current.startX = e.clientX; touchState.current.startY = e.clientY; touchState.current.startPanX = pan.x; touchState.current.startPanY = pan.y; return; }
    if (activePointers.current.size > 1) {
      setIsDrawing(false); touchState.current.isPanning = true; const pts = Array.from(activePointers.current.values()); touchState.current.startDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y); touchState.current.startX = (pts[0].x + pts[1].x) / 2; touchState.current.startY = (pts[0].y + pts[1].y) / 2; touchState.current.startPanX = pan.x; touchState.current.startPanY = pan.y; touchState.current.startScale = scale; return;
    } if (tool === 'pointer') {
      const coords = getCoordinates(e);
      if (selectedIds.length === 1) {
        const obj = (history[historyStep] || []).find(o => o.id === selectedIds[0]), h = obj ? getHandleAt(obj, coords.x, coords.y, scale) : null;
        if (h) { transformRef.current = { type: h, startX: coords.x, startY: coords.y, initialObjs: new Map([[obj!.id, { ...obj! }]]), isFirstMove: true }; setIsDrawing(true); return; }
      }
      let hit = null;
      const currentSnapshot = history[historyStep] || [];
      for (let i = currentSnapshot.length - 1; i >= 0; i--) if (hitTest(currentSnapshot[i], coords.x, coords.y, scale)) { hit = currentSnapshot[i]; break; }

      if (hit) {
        let newIds = selectedIds.includes(hit.id) ? selectedIds : [hit.id];
        if (!selectedIds.includes(hit.id) && hit.groupId) {
          newIds = currentSnapshot.filter(o => o.groupId === hit.groupId).map(o => o.id);
        }
        setSelectedIds(newIds);
        const m = new Map(); currentSnapshot.filter(o => newIds.includes(o.id)).forEach(o => m.set(o.id, { ...o }));
        transformRef.current = { type: 'move', startX: coords.x, startY: coords.y, initialObjs: m, isFirstMove: true }; setIsDrawing(true);
      } else {
        setSelectedIds([]); setMarquee({ x: coords.x, y: coords.y, width: 0, height: 0 }); setIsDrawing(true);
      }
    } else if (tool === 'eraser') {
      setIsDrawing(true);
      const c = getCoordinates(e);
      const snap = history[historyStep] || [];
      let hitId = null;
      for (let i = snap.length - 1; i >= 0; i--) if (hitTest(snap[i], c.x, c.y, scale)) { hitId = snap[i].id; break; }
      if (hitId) {
        const nextSnap = snap.filter(o => o.id !== hitId);
        setHistory([...history.slice(0, historyStep + 1), nextSnap]);
        setHistoryStep(historyStep + 1);
        setSelectedIds(prev => prev.filter(id => id !== hitId));
      }
    } else if (tool === 'text') setEditingText({ ...getCoordinates(e), value: '' });
    else if (tool !== 'pointer') {
      touchState.current.isPanning = false; setIsDrawing(true);
      const rawC = getCoordinates(e), isSnap = snapToGrid || e.shiftKey, c = isSnap ? { x: Math.round(rawC.x / GRID_SIZE) * GRID_SIZE, y: Math.round(rawC.y / GRID_SIZE) * GRID_SIZE } : rawC;
      lastPos.current = c; currentObject.current = { id: Math.random().toString(36).substr(2, 9), type: tool === 'freedraw' ? 'stroke' : tool as any, points: [c], color: colorRef.current, size: brushSizeRef.current, x: c.x, y: c.y, width: 0, height: 0, angle: 0, fillColor: fillColorRef.current, fillStyle: fillStyleRef.current };
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointers.current.has(e.pointerId)) activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touchState.current.isPanning) {
      if (e.cancelable) e.preventDefault();
      if (activePointers.current.size >= 2) {
        const pts = Array.from(activePointers.current.values()), d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), cx = (pts[0].x + pts[1].x)/2, cy = (pts[0].y + pts[1].y)/2;
        setScale(Math.min(Math.max(0.2, touchState.current.startScale * (d / touchState.current.startDist)), 10)); setPan({ x: touchState.current.startPanX + (cx - touchState.current.startX), y: touchState.current.startPanY + (cy - touchState.current.startY) });
      } else setPan({ x: touchState.current.startPanX + (e.clientX - touchState.current.startX), y: touchState.current.startPanY + (e.clientY - touchState.current.startY) });
    } else if (isDrawing && activePointers.current.size === 1) {
      if (e.cancelable) e.preventDefault();
      const exactC = getCoordinates(e), isSnap = snapToGrid || e.shiftKey, c = isSnap ? { x: Math.round(exactC.x / GRID_SIZE) * GRID_SIZE, y: Math.round(exactC.y / GRID_SIZE) * GRID_SIZE } : exactC;
      if (tool === 'pointer') {
        if (marquee) return setMarquee({ ...marquee, width: exactC.x - marquee.x, height: exactC.y - marquee.y });
        if (transformRef.current) {
          const { type, startX, startY, initialObjs, isFirstMove } = transformRef.current;
          let dx = exactC.x - startX, dy = exactC.y - startY;
          if (initialObjs.size === 1) {
            const init = Array.from(initialObjs.values())[0];
            const n = { ...init }; applyTransform(n, init, type, dx, dy, exactC, isSnap);
            if (isFirstMove) { redraw(historyStep, history, n, selectedIds, history[historyStep] || []); transformRef.current.isFirstMove = false; }
            else redraw(historyStep, history, n, selectedIds);
          } else {
            if (isSnap && type === 'move') { dx = Math.round(dx / GRID_SIZE) * GRID_SIZE; dy = Math.round(dy / GRID_SIZE) * GRID_SIZE; }
            const updatedSnapshot = (history[historyStep] || []).map(obj => {
              const init = initialObjs.get(obj.id); if (!init) return obj;
              const n = { ...init }; applyTransform(n, init, type, dx, dy, exactC, isSnap && initialObjs.size === 1); return n;
            });
            redraw(historyStep, history, null, selectedIds, updatedSnapshot);
          }
          return;
        }
      } else if (tool === 'eraser') {
        const snap = history[historyStep] || [];
        let hitId = null;
        for (let i = snap.length - 1; i >= 0; i--) if (hitTest(snap[i], exactC.x, exactC.y, scale)) { hitId = snap[i].id; break; }
        if (hitId) {
          const nextSnap = snap.filter(o => o.id !== hitId);
          const newH = [...history]; newH[historyStep] = nextSnap;
          setHistory(newH); setSelectedIds(prev => prev.filter(id => id !== hitId));
        }
        return;
      }
      if (!currentObject.current) return;
      if (tool === 'freedraw') { const last = currentObject.current.points[currentObject.current.points.length-1]; if (Math.hypot(exactC.x-last.x, exactC.y-last.y)>2) { currentObject.current.points.push(exactC); redraw(historyStep, history, currentObject.current, selectedIds); } }
      else { currentObject.current.width = c.x - currentObject.current.x; currentObject.current.height = c.y - currentObject.current.y; redraw(historyStep, history, currentObject.current, selectedIds); }
      lastPos.current = exactC;
    } else if (tool === 'pointer' || tool === 'eraser') {
      const now = Date.now();
      if (now - lastHoverCheck.current < 50) return;
      lastHoverCheck.current = now;
      const c = getCoordinates(e); let f = false;
      if (tool === 'pointer' && selectedIds.length === 1) { const o = (history[historyStep]||[]).find(o => o.id === selectedIds[0]); if (o && getHandleAt(o, c.x, c.y, scale)) f = true; }
      if (!f) {
        const snap = history[historyStep] || [];
        for (let i = snap.length - 1; i >= 0; i--) if (hitTest(snap[i], c.x, c.y, scale)) { f = true; break; }
      }
      if (f !== isHovering) setIsHovering(f);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointers.current.delete(e.pointerId); touchState.current.isPanning = false;
    if (isDrawing) {
      setIsDrawing(false);
      if (tool === 'pointer' && marquee) {
        const x1 = Math.min(marquee.x, marquee.x + marquee.width), y1 = Math.min(marquee.y, marquee.y + marquee.height), x2 = Math.max(marquee.x, marquee.x + marquee.width), y2 = Math.max(marquee.y, marquee.y + marquee.height);
        const snap = history[historyStep] || [];
        const selectedSet = new Set<string>();
        snap.forEach(o => {
          const ox1 = Math.min(o.x, o.x + o.width), oy1 = Math.min(o.y, o.y + o.height), ox2 = Math.max(o.x, o.x + o.width), oy2 = Math.max(o.y, o.y + o.height);
          if (!(ox2 < x1 || ox1 > x2 || oy2 < y1 || oy1 > y2)) {
            selectedSet.add(o.id);
            if (o.groupId) snap.filter(g => g.groupId === o.groupId).forEach(g => selectedSet.add(g.id));
          }
        });
        setSelectedIds(Array.from(selectedSet));
        setMarquee(null); transformRef.current = null; return;
      }
      if (currentObject.current) {
        const obj = finalizeObj(currentObject.current, scale);
        const nextH = [...history.slice(0, historyStep + 1), [...(history[historyStep] || []), obj]];
        setHistory(nextH.slice(-500)); setHistoryStep(nextH.length - 1);
      } else if (transformRef.current) {
        const exactC = getCoordinates(e), isSnap = snapToGrid || e.shiftKey;
        const { type, startX, startY, initialObjs } = transformRef.current;
        let dx = exactC.x - startX, dy = exactC.y - startY;
        if (isSnap && type === 'move' && initialObjs.size > 1) { dx = Math.round(dx / GRID_SIZE) * GRID_SIZE; dy = Math.round(dy / GRID_SIZE) * GRID_SIZE; }
        const nextSnapshot = (history[historyStep] || []).map(obj => {
          const init = initialObjs.get(obj.id); if (!init) return obj;
          const n = { ...init }; applyTransform(n, init, type, dx, dy, exactC, isSnap && initialObjs.size === 1);
          return finalizeObj(n, scale); // تطبيق تحسينات الحواف وتخزين الـ Jitter Cache
        });
        const nextH = [...history.slice(0, historyStep + 1), nextSnapshot];
        setHistory(nextH.slice(-500)); setHistoryStep(nextH.length - 1);
      }
      transformRef.current = null; currentObject.current = null;
    }
  };
  const cursorClass = () => {
    if (touchState.current.isPanning) return 'cursor-grabbing'; if (isSpacePressed.current) return 'cursor-grab'; if (editingText) return 'cursor-text';
    switch (tool) {
      case 'text': return 'cursor-text'; case 'eraser': return isHovering ? 'cursor-cell' : 'cursor-crosshair';
      case 'pointer': return isHovering ? 'cursor-pointer' : 'cursor-default'; case 'freedraw': case 'rectangle': return 'cursor-crosshair'; default: return 'cursor-default';
    }
  };
  return { tool, setTool, selectedIds, setSelectedIds, marquee, color, setColor, brushSize, setBrushSize, fillColor, setFillColor, fillStyle, setFillStyle, updateFill, snapToGrid, setSnapToGrid, onPointerDown, onPointerMove, onPointerUp, editingText, setEditingText, finishTextEditing, cursorClass: cursorClass() };
}