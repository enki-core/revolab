import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Copy, ImageIcon, Trash2, Eye, Zap, Maximize2, RotateCcw, Palette, Sun, Contrast } from 'lucide-react';

// --- Constants & Types ---
const DOT_PATTERN = [[0,0,1],[0,1,2],[0,2,4],[1,0,8],[1,1,16],[1,2,32],[0,3,64],[1,3,128]];
const BRAILLE_BASE = 0x2800;

interface Settings {
  res: number;
  threshold: number;
  brightness: number;
  contrast: number;
  mode: 'standard' | 'dithering' | 'sobel';
  invert: boolean;
  colorMode: 'none' | 'html';
}

// --- Worker Logic ---
const getWorkerCode = () => `
  const DOT_PATTERN = ${JSON.stringify(DOT_PATTERN)};
  const BRAILLE_BASE = ${BRAILLE_BASE};

  self.onmessage = function(e) {
    const { imageData, settings } = e.data;
    const { res, threshold, brightness, contrast, mode, invert, colorMode } = settings;
    const width = imageData.width;
    const height = imageData.height;
    const pixels = new Float32Array(width * height);
    const colors = imageData.data;

    const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

    for (let i = 0; i < pixels.length; i++) {
      const idx = i << 2;
      let r = colors[idx], g = colors[idx+1], b = colors[idx+2];
      let lum = 0.299 * r + 0.587 * g + 0.114 * b + brightness;
      lum = factor * (lum - 128) + 128;
      pixels[i] = Math.max(0, Math.min(255, lum));
    }

    if (mode === "sobel") {
      const copy = new Float32Array(pixels);
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const gx = -copy[(y-1)*width+x-1] + copy[(y-1)*width+x+1] - 2*copy[y*width+x-1] + 2*copy[y*width+x+1] - copy[(y+1)*width+x-1] + copy[(y+1)*width+x+1];
          const gy = -copy[(y-1)*width+x-1] - 2*copy[(y-1)*width+x] - copy[(y-1)*width+x+1] + copy[(y+1)*width+x-1] + 2*copy[(y+1)*width+x] + copy[(y+1)*width+x+1];
          pixels[y*width+x] = 255 - Math.sqrt(gx*gx + gy*gy);
        }
      }
    } else if (mode === "dithering") {
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = y * width + x;
          const oldVal = pixels[idx], newVal = oldVal < threshold ? 0 : 255;
          pixels[idx] = newVal;
          const err = oldVal - newVal;
          if (x + 1 < width) pixels[idx + 1] += err * 7 / 16;
          if (y + 1 < height) {
            if (x > 0) pixels[idx + width - 1] += err * 3 / 16;
            pixels[idx + width] += err * 5 / 16;
            if (x + 1 < width) pixels[idx + width + 1] += err * 1 / 16;
          }
        }
      }
    }

    let result = "";
    for (let y = 0; y < height; y += 4) {
      let line = "";
      for (let x = 0; x < width; x += 2) {
        let b = 0;
        for (let i = 0; i < 8; i++) {
          const p = DOT_PATTERN[i], px = x + p[0], py = y + p[1];
          if (px < width && py < height) {
            const val = pixels[py * width + px];
            if (invert ? val > threshold : val < threshold) b |= p[2];
          }
        }
        const char = String.fromCharCode(BRAILLE_BASE + b);
        if (colorMode === 'html') {
          const idx = (y * width + x) << 2;
          line += \`<span style="color:rgb(\${colors[idx]},\${colors[idx+1]},\${colors[idx+2]})">\${char}</span>\`;
        } else line += char;
      }
      result += line + (colorMode === 'html' ? "<br/>" : "\\n");
    }
    self.postMessage(result);
  };
`;

export default function PixelToDotMapper() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [output, setOutput] = useState("");
  const [settings, setSettings] = useState<Settings>({ 
    res: 80, threshold: 128, brightness: 0, contrast: 0, 
    mode: 'standard', invert: false, colorMode: 'none' 
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showOriginal, setShowOriginal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    const blob = new Blob([getWorkerCode()], { type: 'application/javascript' });
    workerRef.current = new Worker(URL.createObjectURL(blob));
    workerRef.current.onmessage = (e) => { setOutput(e.data); setIsProcessing(false); };
    return () => workerRef.current?.terminate();
  }, []);

  const process = useCallback(() => {
    if (!image || !workerRef.current) return;
    setIsProcessing(true);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const w = settings.res * 2, h = Math.round((image.height / image.width) * w);
    canvas.width = w; canvas.height = h;
    ctx?.drawImage(image, 0, 0, w, h);
    const imageData = ctx?.getImageData(0, 0, w, h);
    workerRef.current.postMessage({ imageData, settings });
  }, [image, settings]);

  useEffect(() => { process(); }, [process]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { setImage(img); URL.revokeObjectURL(url); };
      img.src = url;
    }
  };

  const copy = () => {
    const text = settings.colorMode === 'html' ? output.replace(/<br\/>/g, '\n').replace(/<[^>]*>/g, '') : output;
    navigator.clipboard.writeText(text);
    setToast("تم النسخ بنجاح");
    setTimeout(() => setToast(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 bg-white dark:bg-[#050508] rounded-[2.5rem] shadow-2xl transition-all border border-gray-100 dark:border-white/5" dir="rtl">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-600/20"><Zap size={24}/></div>
          <div>
            <h1 className="text-xl font-black dark:text-white tracking-tight">محول الصور الذكي</h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pixel-to-Dot Mapper Pro</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setImage(null); setOutput(""); }} className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"><Trash2 size={20}/></button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Controls */}
        <aside className="lg:col-span-4 space-y-6">
          <label className="group block w-full py-5 bg-indigo-600 text-white text-center rounded-[1.5rem] font-black text-sm cursor-pointer hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 active:scale-95">
            <UploadCloud className="inline-block ml-3 animate-bounce" size={22}/> رفع صورة جديدة
            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
          </label>

          <div className="p-6 bg-gray-50 dark:bg-white/5 rounded-[2rem] border border-gray-100 dark:border-white/5 space-y-8">
            <div className="grid grid-cols-3 gap-2">
              {(['standard', 'dithering', 'sobel'] as const).map(m => (
                <button key={m} onClick={() => setSettings(s => ({...s, mode: m}))} className={`py-2 text-[10px] font-bold rounded-lg transition-all ${settings.mode === m ? 'bg-indigo-600 text-white shadow-md' : 'bg-white dark:bg-white/10 text-gray-400 hover:text-gray-600'}`}>{m === 'standard' ? 'عادي' : m === 'dithering' ? 'تنعيم' : 'حواف'}</button>
              ))}
            </div>

            <div className="space-y-6">
              <Slider label="الدقة والكثافة" value={settings.res} min={20} max={180} onChange={(v) => setSettings(s => ({...s, res: v}))} />
              <Slider label="التباين (Threshold)" value={settings.threshold} min={0} max={255} onChange={(v) => setSettings(s => ({...s, threshold: v}))} />
              <div className="grid grid-cols-2 gap-4">
                <Slider label="السطوع" value={settings.brightness} min={-100} max={100} onChange={(v) => setSettings(s => ({...s, brightness: v}))} />
                <Slider label="الحدة" value={settings.contrast} min={-100} max={100} onChange={(v) => setSettings(s => ({...s, contrast: v}))} />
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${settings.colorMode === 'html' ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-white/10 text-gray-400'}`}><Palette size={16}/></div>
                <span className="text-xs font-bold text-gray-500">الألوان الحقيقية</span>
              </div>
              <button onClick={() => setSettings(s => ({...s, colorMode: s.colorMode === 'none' ? 'html' : 'none'}))} className={`w-11 h-6 rounded-full relative transition-all ${settings.colorMode === 'html' ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-white/10'}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.colorMode === 'html' ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
          </div>
        </aside>

        {/* Viewport */}
        <section className="lg:col-span-8 flex flex-col h-[500px] md:h-[600px] bg-gray-50 dark:bg-[#0D0D12] rounded-[2.5rem] border border-gray-100 dark:border-white/5 relative overflow-hidden group shadow-inner">
          <div className="absolute top-6 right-6 flex gap-2 z-10">
            <button onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="p-3 bg-white/10 backdrop-blur-md text-gray-400 rounded-xl hover:bg-white/20"><Maximize2 size={18}/></button>
            <button onClick={() => setZoom(1)} className="p-3 bg-white/10 backdrop-blur-md text-gray-400 rounded-xl hover:bg-white/20"><RotateCcw size={18}/></button>
          </div>

          <div className="flex-1 p-6 overflow-auto scrollbar-none cursor-grab active:cursor-grabbing">
            <AnimatePresence mode="wait">
              {output ? (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: zoom }} style={{ transformOrigin: 'top center' }} className="min-w-max transition-transform duration-300">
                  <div className="relative">
                    {settings.colorMode === 'html' ? (
                      <div className="font-mono text-[8px] leading-[1.1] whitespace-nowrap" dangerouslySetInnerHTML={{ __html: output }} />
                    ) : (
                      <pre className="font-mono text-[8px] leading-[1.1] text-indigo-500 whitespace-pre">{output}</pre>
                    )}
                    {showOriginal && image && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
                        <img src={image.src} className="max-w-full h-auto object-contain" alt="Original" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-20">
                  <ImageIcon size={80} strokeWidth={1} />
                  <p className="text-sm font-black uppercase mt-6 tracking-[0.3em]">انقر للبدء</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {output && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 z-10 px-6 py-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
              <button onPointerDown={() => setShowOriginal(true)} onPointerUp={() => setShowOriginal(false)} className={`p-3 rounded-xl transition-all ${showOriginal ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}><Eye size={20}/></button>
              <div className="w-px h-6 bg-white/10" />
              <button onClick={copy} className="flex items-center gap-2 text-xs font-black text-indigo-500 uppercase tracking-widest px-2"><Copy size={18}/> نسخ</button>
            </div>
          )}

          {isProcessing && (
            <div className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-50">
              <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">جاري المعالجة</span>
            </div>
          )}
        </section>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="fixed bottom-10 left-1/2 -translate-x-1/2 px-8 py-4 bg-gray-900 text-white text-xs font-black rounded-2xl shadow-2xl z-[1000] border border-white/10 uppercase tracking-widest">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const Slider = memo(({ label, value, min, max, onChange }: any) => (
  <div className="space-y-4">
    <div className="flex justify-between items-center px-1">
      <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider">{label}</label>
      <span className="text-[10px] font-mono font-bold text-indigo-500">{value}</span>
    </div>
    <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(parseInt(e.target.value))} className="w-full h-1.5 bg-gray-200 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-indigo-500" />
  </div>
));
