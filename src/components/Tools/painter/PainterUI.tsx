import React from 'react';
import { 
  Palette, Maximize2, Minimize2, Download, Trash2, Eraser, Undo2, Redo2,
  Hand, MousePointer2, ZoomIn, Square, Type, Grid
} from 'lucide-react';
import { HeaderBarProps, DesktopSidebarProps, MobileToolbarProps, BrushSliderProps } from './types';

export const HeaderBar = React.memo(({ isFullScreen, toggleFullScreen, isTouch, tr }: HeaderBarProps) => (
  <div className={`border-b p-4 flex items-center justify-between shrink-0 z-20 ${isTouch ? 'hidden' : ''} ${isFullScreen ? 'bg-transparent' : 'bg-[#161621] border-[#2A2A3A]'}`}>
    <div className="flex items-center gap-3">
      <div className="p-2 bg-[#FF4757]/10 text-[#FF4757] rounded-xl"><Palette size={20}/></div>
      <span className="text-white font-black text-sm tracking-widest uppercase">{tr('الرسام المطور', 'Advanced Painter', 'Pintor Avanzado')}</span>
    </div>
    <button onClick={toggleFullScreen} className="p-2.5 bg-white/5 text-gray-500 rounded-xl hover:text-white transition-colors">
      {isFullScreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
    </button>
  </div>
));

export const DesktopSidebar = React.memo(({ undo, redo, canUndo, canRedo, color, setColor, brushSize, setBrushSize, resetCamera, clearCanvas, saveImage, exportSVG, tool, setTool, fillColor, setFillColor, fillStyle, setFillStyle, updateFill, snapToGrid, setSnapToGrid, tr, isLight }: DesktopSidebarProps) => (
  <div className={`absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 backdrop-blur-xl p-3 rounded-3xl border shadow-[0_20px_40px_rgba(0,0,0,0.4)] z-50 ${isLight ? 'bg-white/80 border-gray-200' : 'bg-[#11111A]/90 border-white/10'}`}>
    <div className="flex flex-col gap-1 border-b border-white/10 pb-3">
      <button onClick={undo} disabled={!canUndo} className={`p-3 disabled:opacity-20 active:scale-90 transition-all ${isLight ? 'text-gray-600 hover:text-black' : 'text-white/70 hover:text-white'}`}><Undo2 size={20}/></button>
      <button onClick={redo} disabled={!canRedo} className={`p-3 disabled:opacity-20 active:scale-90 transition-all ${isLight ? 'text-gray-600 hover:text-black' : 'text-white/70 hover:text-white'}`}><Redo2 size={20}/></button>
    </div>
    <div className="grid grid-cols-2 gap-1 border-b border-white/10 pb-3">
      <button onClick={() => setTool('pointer')} className={`p-3 rounded-xl transition-all ${tool === 'pointer' ? 'bg-[#FF4757] text-white shadow-lg' : (isLight ? 'text-gray-500 hover:bg-black/5' : 'text-white/70 hover:text-white')}`}><MousePointer2 size={20}/></button>
      <button onClick={() => setTool('freedraw')} className={`p-3 rounded-xl transition-all ${tool === 'freedraw' ? 'bg-[#FF4757] text-white shadow-lg' : (isLight ? 'text-gray-500 hover:bg-black/5' : 'text-white/70 hover:text-white')}`}><Palette size={20}/></button>
      <button onClick={() => setTool('rectangle')} className={`p-3 rounded-xl transition-all ${tool === 'rectangle' ? 'bg-[#FF4757] text-white shadow-lg' : (isLight ? 'text-gray-500 hover:bg-black/5' : 'text-white/70 hover:text-white')}`}><Square size={20}/></button>
      <button onClick={() => setTool('text')} className={`p-3 rounded-xl transition-all ${tool === 'text' ? 'bg-[#FF4757] text-white shadow-lg' : (isLight ? 'text-gray-500 hover:bg-black/5' : 'text-white/70 hover:text-white')}`}><Type size={20}/></button>
    </div>
    <div className="flex flex-col gap-2 border-b border-white/10 pb-3 mt-2">
       <span className={`text-[10px] uppercase font-bold text-center ${isLight ? 'text-gray-400' : 'text-white/50'}`}>التعبئة</span>
       <div className="flex gap-1 justify-center">
         <button onClick={() => updateFill('transparent', 'none')} className={`p-2 rounded-xl transition-all ${fillStyle === 'none' ? 'bg-[#FF4757] text-white shadow-lg' : (isLight ? 'text-gray-500 hover:bg-black/5' : 'text-white/70 hover:bg-white/5')}`} title="بدون تعبئة">
           <div className="w-5 h-5 border-2 border-current rounded-md" />
         </button>
         <button onClick={() => updateFill(fillColor === 'transparent' ? color : fillColor, 'solid')} className={`p-2 rounded-xl transition-all ${fillStyle === 'solid' ? 'bg-[#FF4757] text-white shadow-lg' : (isLight ? 'text-gray-500 hover:bg-black/5' : 'text-white/70 hover:bg-white/5')}`} title="تعبئة صلبة">
           <div className="w-5 h-5 bg-current rounded-md border-2 border-current" />
         </button>
         <button onClick={() => updateFill(fillColor === 'transparent' ? color : fillColor, 'hachure')} className={`p-2 rounded-xl transition-all ${fillStyle === 'hachure' ? 'bg-[#FF4757] text-white shadow-lg' : (isLight ? 'text-gray-500 hover:bg-black/5' : 'text-white/70 hover:bg-white/5')}`} title="تعبئة مخططة">
           <div className="w-5 h-5 rounded-md border-2 border-current relative overflow-hidden">
              <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, currentColor 2px, currentColor 4px)' }}></div>
           </div>
         </button>
       </div>
    </div>
    <div className={`relative p-1 rounded-full flex justify-center mt-2 ${isLight ? 'bg-black/5' : 'bg-white/5'}`}>
       <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-8 h-8 rounded-full border-none outline-none overflow-hidden cursor-pointer opacity-0 absolute inset-0 z-10" />
       <div className="w-8 h-8 rounded-full shadow-inner border border-white/20" style={{ backgroundColor: color }} />
    </div>
    <button onClick={() => setColor(isLight ? '#000000' : '#ffffff')} className={`p-3 active:scale-90 transition-all ${isLight ? 'text-gray-500 hover:text-[#FF4757]' : 'text-white/70 hover:text-[#FF4757]'}`}><Eraser size={20}/></button>
    <div className="flex flex-col items-center gap-2 pt-2 border-t border-white/10">
       <input type="range" min="1" max="50" value={brushSize} onChange={e => setBrushSize(parseInt(e.target.value))} className="w-1 h-20 accent-[#FF4757] bg-white/10 rounded-lg appearance-none" style={{ writingMode: 'vertical-lr' }} />
       <span className={`text-[10px] font-bold ${isLight ? 'text-gray-400' : 'text-white/50'}`}>{brushSize}px</span>
    </div>
    <div className="flex flex-col gap-2 pt-2 border-t border-white/10 mt-2">
      <button onClick={resetCamera} className={`p-3 active:scale-90 transition-all ${isLight ? 'text-gray-500 hover:text-blue-500' : 'text-white/70 hover:text-blue-400'}`}><ZoomIn size={20}/></button>
      <button onClick={() => clearCanvas()} className={`p-3 active:scale-90 transition-all ${isLight ? 'text-gray-500 hover:text-red-500' : 'text-white/70 hover:text-red-400'}`}><Trash2 size={20}/></button>
      <button onClick={() => setSnapToGrid(!snapToGrid)} className={`p-3 active:scale-90 transition-all ${snapToGrid ? 'text-[#6C63FF] bg-[#6C63FF]/10 rounded-xl' : (isLight ? 'text-gray-500 hover:text-[#6C63FF]' : 'text-white/70 hover:text-[#6C63FF]')}`} title="محاذاة الشبكة (Grid Snap)"><Grid size={20}/></button>
      <button onClick={saveImage} className="p-3 text-[#FF4757] hover:scale-110 active:scale-90 transition-all" title="تنزيل كصورة PNG"><Download size={20}/></button>
      <button onClick={exportSVG} className="p-3 text-[#6C63FF] hover:scale-110 active:scale-90 transition-all" title="تنزيل كملف SVG"><Download size={20}/></button>
    </div>
  </div>
));

export const MobileToolbar = React.memo(({ undo, canUndo, color, setColor, resetCamera, saveImage, exportSVG, tool, setTool, fillColor, setFillColor, fillStyle, setFillStyle, updateFill, snapToGrid, setSnapToGrid, tr, isLight }: MobileToolbarProps) => (
  <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 backdrop-blur-2xl p-2 rounded-2xl border shadow-2xl z-50 ${isLight ? 'bg-white/90 border-gray-200' : 'bg-[#11111A]/90 border-white/10'}`}>
    <button onClick={undo} disabled={!canUndo} className={`p-2 active:scale-90 disabled:opacity-20 ${isLight ? 'text-gray-700' : 'text-white/80'}`}><Undo2 size={24}/></button>
    <div className="w-px h-8 bg-white/10 mx-0.5" />
    <div className="flex gap-1">
      <button onClick={() => setTool('pointer')} className={`p-2 rounded-xl transition-all ${tool === 'pointer' ? 'text-[#FF4757]' : (isLight ? 'text-gray-400' : 'text-white/70')}`}><MousePointer2 size={24}/></button>
      <button onClick={() => setTool('freedraw')} className={`p-2 rounded-xl transition-all ${tool === 'freedraw' ? 'text-[#FF4757]' : (isLight ? 'text-gray-400' : 'text-white/70')}`}><Palette size={24}/></button>
      <button onClick={() => setTool('rectangle')} className={`p-2 rounded-xl transition-all ${tool === 'rectangle' ? 'text-[#FF4757]' : (isLight ? 'text-gray-400' : 'text-white/70')}`}><Square size={24}/></button>
      <button onClick={() => setTool('text')} className={`p-2 rounded-xl transition-all ${tool === 'text' ? 'text-[#FF4757]' : (isLight ? 'text-gray-400' : 'text-white/70')}`}><Type size={24}/></button>
    </div>
    <div className="w-px h-8 bg-white/10 mx-0.5" />
    <div className="flex gap-1">
         <button onClick={() => updateFill('transparent', 'none')} className={`p-1.5 rounded-xl transition-all ${fillStyle === 'none' ? 'text-[#FF4757]' : (isLight ? 'text-gray-400' : 'text-white/70')}`} title="بدون تعبئة">
           <div className="w-5 h-5 border-2 border-current rounded-md" />
         </button>
         <button onClick={() => updateFill(fillColor === 'transparent' ? color : fillColor, 'solid')} className={`p-1.5 rounded-xl transition-all ${fillStyle === 'solid' ? 'text-[#FF4757]' : (isLight ? 'text-gray-400' : 'text-white/70')}`} title="تعبئة صلبة">
           <div className="w-5 h-5 bg-current rounded-md border-2 border-current" />
         </button>
         <button onClick={() => updateFill(fillColor === 'transparent' ? color : fillColor, 'hachure')} className={`p-1.5 rounded-xl transition-all ${fillStyle === 'hachure' ? 'text-[#FF4757]' : (isLight ? 'text-gray-400' : 'text-white/70')}`} title="تعبئة مخططة">
           <div className="w-5 h-5 rounded-md border-2 border-current relative overflow-hidden">
              <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, currentColor 2px, currentColor 4px)' }}></div>
           </div>
         </button>
    </div>
    <div className="w-px h-8 bg-white/10 mx-0.5" />
    <div className="relative p-1 bg-white/5 rounded-full shadow-inner shrink-0">
       <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-10 h-10 rounded-full border-none outline-none overflow-hidden cursor-pointer opacity-0 absolute inset-0 z-10" />
       <div className="w-10 h-10 rounded-full border-2 border-white/20" style={{ backgroundColor: color }} />
    </div>
    <button onClick={() => setColor(isLight ? '#000000' : '#ffffff')} className={`p-2 active:scale-90 ${isLight ? 'text-gray-700' : 'text-white/80'}`}><Eraser size={24}/></button>
    <div className="w-px h-8 bg-white/10 mx-1" />
    <button onClick={resetCamera} className={`p-2 active:scale-90 ${isLight ? 'text-gray-700' : 'text-white/80'}`}><ZoomIn size={24}/></button>
    <button onClick={() => setSnapToGrid(!snapToGrid)} className={`p-2 active:scale-90 ${snapToGrid ? 'text-[#6C63FF]' : (isLight ? 'text-gray-700' : 'text-white/80')}`} title="Snap"><Grid size={24}/></button>
    <button onClick={saveImage} className="p-2 text-[#FF4757] hover:text-white active:scale-90" title="PNG"><Download size={24}/></button>
    <button onClick={exportSVG} className="p-2 text-[#6C63FF] hover:text-white active:scale-90" title="SVG"><Download size={24}/></button>
  </div>
));

export const BrushSlider = React.memo(({ brushSize, setBrushSize, isLight }: BrushSliderProps) => (
  <div className={`absolute top-6 left-6 backdrop-blur-xl p-3 rounded-full border z-50 flex flex-col items-center shadow-lg ${isLight ? 'bg-white/80 border-gray-200' : 'bg-[#11111A]/80 border-white/10'}`}>
    <input type="range" min="1" max="50" value={brushSize} onChange={e => setBrushSize(parseInt(e.target.value))} className="w-1.5 h-32 accent-[#FF4757] bg-white/10 rounded-lg appearance-none cursor-pointer" style={{ writingMode: 'vertical-lr' }} />
  </div>
));

export const CanvasStatusBar = React.memo(({ scale, tr, isLight }: { scale: number, tr: any, isLight: boolean }) => (
  <div className={`absolute bottom-6 left-6 backdrop-blur-md px-4 py-2 rounded-xl border text-[10px] font-mono tracking-widest uppercase pointer-events-none z-40 flex items-center gap-3 ${isLight ? 'bg-white/80 border-gray-200 text-gray-500' : 'bg-[#11111A]/80 border-white/5 text-white/50'}`}>
    <span className="flex items-center gap-1"><MousePointer2 size={12} /> {tr('رسم', 'Draw', 'Dibujar')}</span>
    <span className="flex items-center gap-1 border-l border-white/10 pl-3"><Hand size={12} /> {tr('تحريك', 'Pan', 'Mover')}</span>
    <span className="border-l border-white/10 pl-3">{tr('تكبير', 'Zoom', 'Zoom')}: {Math.round(scale * 100)}%</span>
  </div>
));
