import React, { useState, useRef, useEffect } from 'react';
import exifr from 'exifr';
import { toast, Toaster } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Info, Layers, SplitSquareHorizontal, Activity, MapPin, Search, Trash2, Brush } from 'lucide-react';
import { ReactCompareSlider } from 'react-compare-slider';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { useTranslation } from 'react-i18next';

import { useELA, runWasmSimulation, exportToPdf, exportToZip, exportCSV, ThemeType, IExifData } from './RevoDetective_Logic';
import { DropzoneArea, CameraStats, MapTab, ForensicsTab, ExportActionBar } from './RevoDetective_UI';

export default function RevoDetective() {
  const { t } = useTranslation();
  
  // App State
  const [appTheme, setAppTheme] = useState<'cyber'|'light'>('cyber');
  const [activeTab, setActiveTab] = useState<'metadata'|'ela'|'map'|'compare'|'forensics'>('metadata');
  const [processState, setProcessState] = useState<'idle'|'processing'|'done'|'error'>('idle');
  
  // Batch State
  const [files, setFiles] = useState<File[]>([]);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const file = files[activeFileIndex] || null;

  // File Specific State
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [exifData, setExifData] = useState<IExifData | null>(null);
  const [isExifEmpty, setIsExifEmpty] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  // Tools
  const { elaImageUrl, elaImageUrlSecondary, isProcessingELA, runELA } = useELA();
  const [elaQuality, setElaQuality] = useState(90);
  const [elaMultiplier, setElaMultiplier] = useState(15);
  const [elaDualMode, setElaDualMode] = useState(false);
  const [elaHeatmap, setElaHeatmap] = useState(false);
  const [elaDetectAreas, setElaDetectAreas] = useState(false);
  const [elaInvert, setElaInvert] = useState(false);
  const [isBlurMode, setIsBlurMode] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize WASM simulation
  useEffect(() => {
    runWasmSimulation().then(success => {
      if (success) toast.success("WebAssembly (WASM) Engine Initialized!");
    });
  }, []);

  const processFile = async (selectedFile: File) => {
    setProcessState('processing');
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);

    try {
      const data = await exifr.parse(selectedFile, { iptc: true, xmp: true, tiff: true });
      if (!data || Object.keys(data).length === 0) {
        setIsExifEmpty(true); setExifData(null);
      } else {
        setIsExifEmpty(false); setExifData(data);
      }

      const thumbBlob = await exifr.thumbnail(selectedFile);
      if (thumbBlob) setThumbnailUrl(URL.createObjectURL(new Blob([thumbBlob])));

      runELA(url, elaQuality, elaMultiplier, elaDualMode, setProcessState, elaHeatmap, elaDetectAreas);
    } catch (err) {
      toast.error(t('error_processing'));
      setProcessState('error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setFiles(newFiles);
      setActiveFileIndex(0);
      processFile(newFiles[0]);
    }
  };

  const clearData = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFiles([]); setActiveFileIndex(0); setPreviewUrl(null); setExifData(null); setProcessState('idle');
  };

  // Manual Face Blur logic
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isBlurMode || !canvasRef.current || !previewUrl) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
    const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
    
    ctx.filter = 'blur(10px)';
    ctx.beginPath();
    ctx.arc(x, y, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.filter = 'none';
    toast.success("تم طمس المنطقة لحماية الخصوصية.");
  };

  // Initialization for drawing canvas
  useEffect(() => {
    if (previewUrl && isBlurMode && canvasRef.current) {
      const img = new Image();
      img.onload = () => {
        canvasRef.current!.width = img.width;
        canvasRef.current!.height = img.height;
        const ctx = canvasRef.current!.getContext('2d');
        ctx?.drawImage(img, 0, 0);
      };
      img.src = previewUrl;
    }
  }, [previewUrl, isBlurMode]);

  const themes: Record<'cyber'|'light', ThemeType> = {
    cyber: { bg: 'bg-[#050508]', text: 'text-white', textMuted: 'text-slate-400', border: 'border-slate-800', buttonActive: 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/50', buttonInactive: 'bg-black/50 text-slate-400 border border-slate-800 hover:bg-slate-800' },
    light: { bg: 'bg-slate-100', text: 'text-slate-900', textMuted: 'text-slate-500', border: 'border-slate-300', buttonActive: 'bg-blue-600 text-white border border-blue-700 shadow-lg', buttonInactive: 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50' }
  };
  const currentTheme = themes[appTheme];

  return (
    <div className={`min-h-screen ${currentTheme.bg} transition-colors duration-500 p-4 md:p-8 font-sans`}>
      <Toaster position="top-center" theme={appTheme === 'cyber' ? 'dark' : 'light'} />
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-center relative z-10">
          <div className="flex items-center gap-3">
             <div className="p-3 rounded-2xl border bg-emerald-500/10 text-emerald-500"><ShieldCheck size={22} /></div>
             <div><h2 className={`font-black text-sm uppercase ${currentTheme.text}`}>{t('title')}</h2></div>
          </div>
          <button onClick={() => setAppTheme(p => p === 'cyber' ? 'light' : 'cyber')} className={`p-2 rounded-full border ${currentTheme.border} ${currentTheme.text}`}>تبديل الثيم</button>
        </div>

        {/* Batch Navigation */}
        {files.length > 1 && (
          <div className={`flex items-center justify-between p-3 rounded-xl border ${currentTheme.border} ${appTheme === 'cyber' ? 'bg-[#0D0D15]' : 'bg-white'}`}>
             <span className={`text-xs font-bold ${currentTheme.text}`}>ملف {activeFileIndex + 1} من {files.length}: {file?.name}</span>
             <div className="flex gap-2">
               <button onClick={() => { setActiveFileIndex(prev => Math.max(0, prev - 1)); processFile(files[Math.max(0, activeFileIndex - 1)]); }} className={`px-3 py-1 text-xs rounded border ${currentTheme.border}`}>السابق</button>
               <button onClick={() => { setActiveFileIndex(prev => Math.min(files.length - 1, prev + 1)); processFile(files[Math.min(files.length - 1, activeFileIndex + 1)]); }} className={`px-3 py-1 text-xs rounded border ${currentTheme.border}`}>التالي</button>
             </div>
          </div>
        )}

        {/* Main Content */}
        {!file ? (
          <DropzoneArea fileInputRef={fileInputRef} handleFileChange={handleFileChange} appTheme={appTheme} currentTheme={currentTheme} />
        ) : (
          <div className="space-y-6">
             <div className="flex justify-between items-center">
                <button onClick={clearData} className="px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-500/10 rounded-xl transition-all flex items-center gap-2"><Trash2 size={16} /> مسح الكل</button>
             </div>

             <div className={`flex flex-wrap gap-2 ${currentTheme.text}`}>
                {[{ id: 'metadata', label: 'EXIF', icon: <Info size={16} /> }, { id: 'ela', label: 'ELA', icon: <Layers size={16} /> }, { id: 'map', label: 'GPS', icon: <MapPin size={16} /> }, { id: 'forensics', label: 'أدوات', icon: <Activity size={16} /> }].map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === tab.id ? currentTheme.buttonActive : currentTheme.buttonInactive}`}>{tab.icon} {tab.label}</button>
                ))}
             </div>

             <AnimatePresence mode="wait">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  
                  {activeTab === 'metadata' && (
                    <div className="space-y-4">
                      {isExifEmpty ? <div className={`p-8 rounded-2xl border text-center ${currentTheme.border}`}><h3 className={currentTheme.text}>لا توجد ميتا داتا</h3></div> : null}
                      <CameraStats exifData={exifData!} appTheme={appTheme} currentTheme={currentTheme} />
                    </div>
                  )}

                  {activeTab === 'ela' && (
                    <div className="space-y-4">
                      {/* Face Blur Toggle */}
                      <div className="flex justify-end">
                         <button onClick={() => setIsBlurMode(!isBlurMode)} className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${isBlurMode ? 'bg-red-500 text-white' : currentTheme.buttonInactive}`}><Brush size={16}/> {isBlurMode ? 'أداة الطمس مُفعلة (انقر على الصورة)' : 'تفعيل أداة طمس الوجوه (Face Blur)'}</button>
                      </div>

                      <div className={`rounded-xl overflow-hidden border ${currentTheme.border} ${appTheme === 'cyber' ? 'bg-black' : 'bg-slate-100'} relative`}>
                         {isBlurMode ? (
                           <canvas ref={canvasRef} onClick={handleCanvasClick} className="w-full h-[400px] object-contain cursor-crosshair" />
                         ) : (
                           <TransformWrapper initialScale={1}>
                            <TransformComponent wrapperClass="w-full h-[400px]">
                               <ReactCompareSlider
                                  itemOne={<img src={previewUrl!} alt="Original" className={`w-full h-full object-contain ${elaInvert ? 'invert' : ''}`} />}
                                  itemTwo={<img src={elaImageUrl || previewUrl!} alt="ELA Map" className={`w-full h-full object-contain ${elaInvert ? 'invert' : ''}`} />}
                               />
                            </TransformComponent>
                           </TransformWrapper>
                         )}
                      </div>

                      <div className={`p-4 rounded-xl border flex flex-wrap gap-4 ${currentTheme.border}`}>
                          <label className="flex items-center gap-2 text-[10px] font-bold cursor-pointer">
                            <input type="checkbox" checked={elaHeatmap} onChange={e => setElaHeatmap(e.target.checked)} className="accent-emerald-500" />
                            <span className={currentTheme.text}>خريطة حرارية (Heatmap)</span>
                          </label>
                          <label className="flex items-center gap-2 text-[10px] font-bold cursor-pointer">
                            <input type="checkbox" checked={elaDetectAreas} onChange={e => setElaDetectAreas(e.target.checked)} className="accent-emerald-500" />
                            <span className={currentTheme.text}>التحديد التلقائي للمناطق الحمراء</span>
                          </label>
                      </div>
                    </div>
                  )}

                  {activeTab === 'map' && <MapTab exifData={exifData!} appTheme={appTheme} currentTheme={currentTheme} />}
                  {activeTab === 'forensics' && <ForensicsTab appTheme={appTheme} currentTheme={currentTheme} hexPreview={null} thumbnailUrl={thumbnailUrl} extractedStrings={null} lsbData={null} previewUrl={previewUrl} handleExtractStrings={() => {}} handleLSB={() => {}} />}
                </motion.div>
             </AnimatePresence>

             <ExportActionBar 
                appTheme={appTheme} currentTheme={currentTheme} 
                exportToPdf={() => exportToPdf(previewUrl, elaImageUrl, exifData, "hash")} 
                exportToZip={() => exportToZip(file, elaImageUrl, exifData)} 
                exportCSV={() => exportCSV(exifData)} 
                t={t} 
             />
          </div>
        )}
      </div>
    </div>
  );
}
