import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getTranslator } from '@/pages/index/utils/translator';
import { SceneObject } from './types';
import { renderObject, renderGrid } from './PainterRender';
import { HeaderBar, DesktopSidebar, MobileToolbar, BrushSlider, CanvasStatusBar } from './PainterUI';
import { usePainterHistory } from './usePainterHistory';
import { useCanvasCamera } from './useCanvasCamera';
import { usePainterEffects } from './usePainterEffects';
import { actionClearCanvas, actionSaveImage, actionExportSVG } from './PainterActions';
import { usePainterLogic } from './usePainterLogic';

export default function RevoPainter({ language = 'ar', isLight = false }: { language?: string, isLight?: boolean }) {
  const tr = getTranslator(language);
  const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const staticCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeCanvasRef = useRef<HTMLCanvasElement>(null);

  const { history, setHistory, historyStep, setHistoryStep, historyRef, historyStepRef, undo, redo } = usePainterHistory();
  const { scale, pan, touchState, getCoordinates, resetCamera } = useCanvasCamera(activeCanvasRef);
  const isSpacePressed = useRef(false);
  const lastStepRef = useRef(-1);
  const lastSelRef = useRef<string | null>(null);
  const lastPanRef = useRef(pan);
  const lastScaleRef = useRef(scale);
  
  const redrawStatic = useCallback((objects: SceneObject[], selIds: string[] = [], liveObj: SceneObject | null = null) => {
    const c = staticCanvasRef.current, x = c?.getContext('2d'); if (!c || !x) return;
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.restore();
    
    x.save();
    x.translate(pan.x, pan.y);
    x.scale(scale, scale);
    
    const dpr = window.devicePixelRatio || 1;
    const cssWidth = c.width / dpr, cssHeight = c.height / dpr;
    
    // رسم الشبكة الخلفية قبل الكائنات
    renderGrid(x, cssWidth, cssHeight, scale, pan, isLight);

    const left = -pan.x / scale, top = -pan.y / scale, right = left + cssWidth / scale, bottom = top + cssHeight / scale;
    objects.forEach(obj => { 
      if (!(liveObj && liveObj.id === obj.id)) {
        const ox1 = Math.min(obj.x, obj.x + obj.width), oy1 = Math.min(obj.y, obj.y + obj.height), ox2 = Math.max(obj.x, obj.x + obj.width), oy2 = Math.max(obj.y, obj.y + obj.height);
        if (ox2 < left || ox1 > right || oy2 < top || oy1 > bottom) return;
        renderObject(x, obj, selIds.includes(obj.id) && !liveObj, scale); 
      } 
    });
    x.restore();
  }, [scale, pan, isLight]);

  const redrawActive = useCallback((liveObject: SceneObject | null) => {
    const canvas = activeCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    if (liveObject) renderObject(ctx, liveObject, false, scale);
  }, [scale]);

  const redraw = useCallback((step: number, hist: SceneObject[][], live: SceneObject | null = null, selIds: string[] = [], tempSnapshot?: SceneObject[]) => {
    const objects = tempSnapshot || hist[step] || [];
    if (lastStepRef.current !== step || tempSnapshot) {
      redrawStatic(objects, selIds, live); lastStepRef.current = step;
    } redrawActive(live);
  }, [redrawStatic, redrawActive]);

  const {
    tool, setTool, selectedIds, marquee, color, setColor, brushSize, setBrushSize,
    fillColor, setFillColor, fillStyle, setFillStyle, updateFill, snapToGrid, setSnapToGrid,
    onPointerDown, onPointerMove, onPointerUp,
    editingText, setEditingText, finishTextEditing
  } = usePainterLogic({
    history, setHistory, historyStep, setHistoryStep, scale, pan,
    touchState, getCoordinates, redraw, isSpacePressed, tr, isLight
  });

  useEffect(() => { redraw(historyStep, history, null, selectedIds); }, [historyStep, history, redraw, selectedIds]);

  // Prevent native touch behaviors like pull-to-refresh or overscroll on mobile.
  // We attach a native, non-passive event listener to be able to call e.preventDefault().
  // React's synthetic event listeners are passive by default for `touchmove`.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !isTouch) return;

    const preventDefaultOnTouchMove = (e: TouchEvent) => { if (e.touches.length >= 2) e.preventDefault(); };

    el.addEventListener('touchmove', preventDefaultOnTouchMove, { passive: false });
    return () => el.removeEventListener('touchmove', preventDefaultOnTouchMove);
  }, [isTouch]);
  
  usePainterEffects(staticCanvasRef, activeCanvasRef, containerRef, redraw, historyRef, historyStepRef, isSpacePressed, lastStepRef);

  const clearCanvas = (save = true) => actionClearCanvas(staticCanvasRef, activeCanvasRef, setHistory, setHistoryStep, historyStep, history, save);
  const saveImage = () => actionSaveImage(staticCanvasRef, activeCanvasRef, isLight);
  const exportSVG = () => {
    if (staticCanvasRef.current) {
      const dpr = window.devicePixelRatio || 1;
      actionExportSVG(history[historyStep] || [], staticCanvasRef.current.width / dpr, staticCanvasRef.current.height / dpr);
    }
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen();
    else document.exitFullscreen();
    setIsFullScreen(!isFullScreen);
  };

  return (
    <div ref={containerRef} className={`flex flex-col w-full max-w-5xl mx-auto overflow-hidden shadow-2xl transition-all relative ${isFullScreen ? 'fixed inset-0 z-[9999]' : 'h-[75vh] min-h-[600px] rounded-3xl'} ${isLight ? 'bg-white border-gray-200' : 'bg-[#0A0A0F] border-[#2A2A3A]'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      <HeaderBar isFullScreen={isFullScreen} toggleFullScreen={toggleFullScreen} isTouch={isTouch} tr={tr} />

      {!isTouch && <DesktopSidebar 
        undo={undo} redo={redo} canUndo={historyStep >= 0} canRedo={historyStep < history.length - 1}
        color={color} setColor={setColor} brushSize={brushSize} setBrushSize={setBrushSize}
        resetCamera={resetCamera} clearCanvas={clearCanvas} saveImage={saveImage} exportSVG={exportSVG}
        tool={tool} setTool={setTool}
        fillColor={fillColor} setFillColor={setFillColor} fillStyle={fillStyle} setFillStyle={setFillStyle} updateFill={updateFill}
        snapToGrid={snapToGrid} setSnapToGrid={setSnapToGrid}
        tr={tr} isLight={isLight}
      />}

      {isTouch && <MobileToolbar undo={undo} canUndo={historyStep >= 0} color={color} setColor={setColor} resetCamera={resetCamera} saveImage={saveImage} exportSVG={exportSVG} tool={tool} setTool={setTool} fillColor={fillColor} setFillColor={setFillColor} fillStyle={fillStyle} setFillStyle={setFillStyle} updateFill={updateFill} snapToGrid={snapToGrid} setSnapToGrid={setSnapToGrid} tr={tr} isLight={isLight} />}
      {isTouch && <BrushSlider brushSize={brushSize} setBrushSize={setBrushSize} isLight={isLight} />}
      {!isTouch && <CanvasStatusBar scale={scale} tr={tr} isLight={isLight} />}

      {/* Canvas */}
      <div 
        className={`flex-1 relative overflow-hidden shadow-inner touch-none cursor-crosshair ${isLight ? 'bg-[#fcfcfc]' : 'bg-[#161621]'}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        {/* Text Editor Overlay */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0,
          transformOrigin: '0 0',
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          pointerEvents: 'none',
          zIndex: 30
        }}>
          {editingText && (() => {
            const isRTL = /[\u0600-\u06FF]/.test(editingText.value);
            return (
            <textarea
              autoFocus
              value={editingText.value}
              onChange={(e) => setEditingText({ ...editingText, value: e.target.value })}
              onBlur={(e) => finishTextEditing(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) e.currentTarget.blur(); }}
              style={{
                position: 'absolute',
                left: editingText.x,
                top: editingText.y,
                transform: isRTL ? 'translateX(-100%)' : 'none',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: color,
                font: `bold ${brushSize * 4}px sans-serif`,
                padding: 0,
                margin: 0,
                resize: 'none',
                whiteSpace: 'pre',
                overflow: 'hidden',
                pointerEvents: 'auto',
                minWidth: '100px',
                textAlign: isRTL ? 'right' : 'left'
              }}
              dir="auto"
            />
            );
          })()}
        </div>

        {/* Marquee Selection Box */}
        {marquee && (
          <div style={{
            position: 'absolute',
            left: Math.min(marquee.x, marquee.x + marquee.width) * scale + pan.x,
            top: Math.min(marquee.y, marquee.y + marquee.height) * scale + pan.y,
            width: Math.abs(marquee.width) * scale,
            height: Math.abs(marquee.height) * scale,
            border: '1px solid #6C63FF',
            backgroundColor: 'rgba(108, 99, 255, 0.1)',
            pointerEvents: 'none',
            zIndex: 40
          }} />
        )}

        {[staticCanvasRef, activeCanvasRef].map((ref, i) => (
          <canvas 
            key={i}
            ref={ref} 
            className="absolute top-0 left-0 w-full h-full block" 
            style={{ 
              touchAction: 'none',
              pointerEvents: i === 0 ? 'none' : 'auto'
            }} 
          />
        ))}
      </div>
    </div>
  );
}
