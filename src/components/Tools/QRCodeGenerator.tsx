import React, { useState, useEffect, useRef, memo, useReducer, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCodeStyling, { DrawType, TypeNumber, ErrorCorrectionLevel, DotType, CornerSquareType, CornerDotType } from 'qr-code-styling';
import JSZip from 'jszip';
import jsQR from 'jsqr';
import * as htmlToImage from 'html-to-image';
import { 
  Download, QrCode, Link, Type, Share2, Copy, Check, 
  Wand2, Monitor, Smartphone, ArrowLeftRight, Settings2, 
  Hash, ShieldCheck, Image as ImageIcon, Sparkles,
  Wifi, UserCircle2, Mail, Upload, Palette, Layers,
  Trash2, RefreshCcw, Info, FileJson, History, ScanLine, 
  FileDown, Save, Zap, CircleDot, Square, Star, Box, Maximize,
  Focus, Minimize2, CheckCircle2, ChevronDown, BarChart, Target,
  ImagePlus, Move, Type as TypeIcon
} from 'lucide-react';
import { toast } from 'sonner';

// --- Types & Config ---
type TemplateType = 'text' | 'wifi' | 'vcard' | 'email' | 'batch' | 'scan';
type FileExtension = 'png' | 'svg' | 'webp';
type CTAFrameType = 'none' | 'classic' | 'modern' | 'bubble' | 'focus';

interface QRState {
  activeTab: TemplateType;
  text: string;
  dotsColor: string;
  dotsType: DotType;
  cornersSquareType: CornerSquareType;
  cornersDotType: CornerDotType;
  bgColor: string;
  isTransparent: boolean;
  level: ErrorCorrectionLevel;
  customLogo: string | null;
  logoSize: number;
  excavateLogo: boolean;
  history: any[];
  wifi: { ssid: string; pass: string; type: string };
  vcard: { name: string; phone: string; email: string; company: string };
  email: { addr: string; subject: string; body: string };
  exportFormat: FileExtension;
  useGradient: boolean;
  gradientColor2: string;
  useUTM: boolean;
  utm: { source: string; medium: string; campaign: string };
  // CTA Frame Features
  ctaFrame: CTAFrameType;
  ctaText: string;
}

type Action = 
  | { type: 'SET_TAB'; payload: TemplateType }
  | { type: 'SET_TEXT'; payload: string }
  | { type: 'SET_DOTS_COLOR'; payload: string }
  | { type: 'SET_DOTS_TYPE'; payload: DotType }
  | { type: 'SET_CORNERS_SQUARE'; payload: CornerSquareType }
  | { type: 'SET_CORNERS_DOT'; payload: CornerDotType }
  | { type: 'SET_BG_COLOR'; payload: string }
  | { type: 'TOGGLE_TRANSPARENT' }
  | { type: 'SET_LEVEL'; payload: ErrorCorrectionLevel }
  | { type: 'SET_LOGO'; payload: string | null }
  | { type: 'SET_LOGO_SIZE'; payload: number }
  | { type: 'TOGGLE_EXCAVATE' }
  | { type: 'SET_WIFI'; payload: any }
  | { type: 'SET_VCARD'; payload: any }
  | { type: 'SET_EMAIL'; payload: any }
  | { type: 'ADD_HISTORY'; payload: any }
  | { type: 'LOAD_HISTORY'; payload: any }
  | { type: 'SET_FORMAT'; payload: FileExtension }
  | { type: 'TOGGLE_GRADIENT' }
  | { type: 'SET_GRADIENT_COLOR2'; payload: string }
  | { type: 'TOGGLE_UTM' }
  | { type: 'SET_UTM'; payload: any }
  | { type: 'SET_CTA_FRAME'; payload: CTAFrameType }
  | { type: 'SET_CTA_TEXT'; payload: string }
  | { type: 'APPLY_THEME'; payload: any };

// --- Themes Config ---
const THEMES = [
  { id: 'cyber', name: 'Cyberpunk', color1: '#00f2ff', color2: '#ff00ff', dots: 'classy-rounded', corner: 'square', bg: '#050505' },
  { id: 'sunset', name: 'Sunset', color1: '#f59e0b', color2: '#ef4444', dots: 'rounded', corner: 'extra-rounded', bg: '#ffffff' },
  { id: 'ocean', name: 'Ocean', color1: '#06b6d4', color2: '#3b82f6', dots: 'dots', corner: 'dot', bg: '#ffffff' },
  { id: 'emerald', name: 'Emerald', color1: '#10b981', color2: '#059669', dots: 'classy-rounded', corner: 'extra-rounded', bg: '#050505' }
];

// --- Custom Hook: useDebounce ---
function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const qrReducer = (state: QRState, action: Action): QRState => {
  switch (action.type) {
    case 'SET_TAB': return { ...state, activeTab: action.payload };
    case 'SET_TEXT': return { ...state, text: action.payload };
    case 'SET_DOTS_COLOR': return { ...state, dotsColor: action.payload };
    case 'SET_DOTS_TYPE': return { ...state, dotsType: action.payload };
    case 'SET_CORNERS_SQUARE': return { ...state, cornersSquareType: action.payload };
    case 'SET_CORNERS_DOT': return { ...state, cornersDotType: action.payload };
    case 'SET_BG_COLOR': return { ...state, bgColor: action.payload };
    case 'TOGGLE_TRANSPARENT': 
      const nextT = !state.isTransparent;
      return { ...state, isTransparent: nextT, bgColor: nextT ? 'transparent' : '#ffffff' };
    case 'SET_LEVEL': return { ...state, level: action.payload };
    case 'SET_LOGO': return { ...state, customLogo: action.payload };
    case 'SET_LOGO_SIZE': return { ...state, logoSize: action.payload };
    case 'TOGGLE_EXCAVATE': return { ...state, excavateLogo: !state.excavateLogo };
    case 'SET_WIFI': return { ...state, wifi: { ...state.wifi, ...action.payload } };
    case 'SET_VCARD': return { ...state, vcard: { ...state.vcard, ...action.payload } };
    case 'SET_EMAIL': return { ...state, email: { ...state.email, ...action.payload } };
    case 'ADD_HISTORY': 
      const newHistory = [action.payload, ...state.history.slice(0, 9)];
      localStorage.setItem('revo_qr_history', JSON.stringify(newHistory));
      return { ...state, history: newHistory };
    case 'LOAD_HISTORY': return { ...state, history: action.payload };
    case 'SET_FORMAT': return { ...state, exportFormat: action.payload };
    case 'TOGGLE_GRADIENT': return { ...state, useGradient: !state.useGradient };
    case 'SET_GRADIENT_COLOR2': return { ...state, gradientColor2: action.payload };
    case 'TOGGLE_UTM': return { ...state, useUTM: !state.useUTM };
    case 'SET_UTM': return { ...state, utm: { ...state.utm, ...action.payload } };
    case 'SET_CTA_FRAME': return { ...state, ctaFrame: action.payload };
    case 'SET_CTA_TEXT': return { ...state, ctaText: action.payload };
    case 'APPLY_THEME': 
      return { 
        ...state, 
        dotsColor: action.payload.color1, 
        gradientColor2: action.payload.color2, 
        useGradient: true, 
        dotsType: action.payload.dots, 
        cornersSquareType: action.payload.corner,
        bgColor: action.payload.bg,
        isTransparent: action.payload.bg === 'transparent'
      };
    default: return state;
  }
};

const initialState: QRState = {
  activeTab: 'text',
  text: 'https://revolab.security',
  dotsColor: '#6366f1',
  dotsType: 'rounded',
  cornersSquareType: 'extra-rounded',
  cornersDotType: 'dot',
  bgColor: '#ffffff',
  isTransparent: false,
  level: 'H',
  customLogo: '/pwa-192x192.png',
  logoSize: 0.2,
  excavateLogo: true,
  history: [],
  wifi: { ssid: '', pass: '', type: 'WPA' },
  vcard: { name: '', phone: '', email: '', company: '' },
  email: { addr: '', subject: '', body: '' },
  exportFormat: 'png',
  useGradient: false,
  gradientColor2: '#a855f7',
  useUTM: false,
  utm: { source: '', medium: '', campaign: '' },
  ctaFrame: 'none',
  ctaText: 'Scan Me'
};

export default function QRCodeGenerator() {
  const [state, dispatch] = useReducer(qrReducer, initialState);
  const [copied, setCopied] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const getCompiledPayload = useCallback((currState: QRState) => {
    switch (currState.activeTab) {
      case 'wifi': return `WIFI:S:${currState.wifi.ssid};T:${currState.wifi.type};P:${currState.wifi.pass};;`;
      case 'vcard': return `BEGIN:VCARD\nVERSION:3.0\nFN:${currState.vcard.name}\nTEL:${currState.vcard.phone}\nEMAIL:${currState.vcard.email}\nORG:${currState.vcard.company}\nEND:VCARD`;
      case 'email': return `MATMSG:TO:${currState.email.addr};SUB:${currState.email.subject};BODY:${currState.email.body};;`;
      case 'text':
      default:
        let final = currState.text;
        if (currState.useUTM && final.startsWith('http')) {
          try {
            const url = new URL(final);
            if (currState.utm.source) url.searchParams.set('utm_source', currState.utm.source);
            if (currState.utm.medium) url.searchParams.set('utm_medium', currState.utm.medium);
            if (currState.utm.campaign) url.searchParams.set('utm_campaign', currState.utm.campaign);
            final = url.toString();
          } catch(e) {}
        }
        return final;
    }
  }, []);

  const compiledData = useMemo(() => getCompiledPayload(state), [state, getCompiledPayload]);
  const debouncedData = useDebounce(compiledData, 300);

  const [qrStyling] = useState(() => new QRCodeStyling({
    width: 600,
    height: 600,
    type: 'canvas' as DrawType,
    data: state.text,
    image: state.customLogo || undefined,
    dotsOptions: { color: state.dotsColor, type: state.dotsType },
    backgroundOptions: { color: state.bgColor },
    imageOptions: { crossOrigin: 'anonymous', margin: 10 },
    qrOptions: { errorCorrectionLevel: state.level }
  }));

  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('revo_qr_history');
    if (saved) dispatch({ type: 'LOAD_HISTORY', payload: JSON.parse(saved) });
  }, []);

  useEffect(() => {
    if (qrRef.current && qrRef.current.children.length === 0) {
      qrStyling.append(qrRef.current);
    }
  }, [qrStyling]);

  useEffect(() => {
    const dotsOptions: any = { type: state.dotsType };
    if (state.useGradient) {
      dotsOptions.gradient = {
        type: "linear",
        colorStops: [{ offset: 0, color: state.dotsColor }, { offset: 1, color: state.gradientColor2 }]
      };
    } else {
      dotsOptions.color = state.dotsColor;
    }

    qrStyling.update({
      data: debouncedData || ' ',
      image: state.customLogo || undefined,
      dotsOptions,
      backgroundOptions: { color: state.bgColor },
      cornersSquareOptions: { type: state.cornersSquareType, color: state.dotsColor },
      cornersDotOptions: { type: state.cornersDotType, color: state.dotsColor },
      qrOptions: { errorCorrectionLevel: state.level },
      imageOptions: { 
        crossOrigin: 'anonymous', 
        margin: 10,
        imageSize: state.logoSize,
        hideBackgroundDots: state.excavateLogo
      }
    });
  }, [debouncedData, state.dotsColor, state.dotsType, state.bgColor, state.cornersSquareType, state.cornersDotType, state.level, state.customLogo, state.logoSize, state.excavateLogo, state.useGradient, state.gradientColor2, qrStyling]);

  // --- Handlers ---
  const handleDownload = async () => {
    if (!compiledData.trim()) return toast.error('يرجى إدخال بيانات أولاً');
    
    if (state.ctaFrame !== 'none' && exportRef.current) {
      toast.info('جاري تصدير الإطار الاحترافي...');
      try {
        const dataUrl = await htmlToImage.toPng(exportRef.current, { quality: 1, pixelRatio: 3 });
        const link = document.createElement('a');
        link.download = `Revo-Pro-QR-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        toast.error('حدث خطأ أثناء تصدير الإطار');
      }
    } else {
      qrStyling.update({ data: compiledData });
      await qrStyling.download({ name: `Revo-Elite-QR-${Date.now()}`, extension: state.exportFormat });
    }
    
    dispatch({ type: 'ADD_HISTORY', payload: { 
      text: compiledData, 
      dotsColor: state.dotsColor, 
      type: state.activeTab,
      timestamp: Date.now() 
    } });
    toast.success('تم التصدير بنجاح!');
  };

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split('\n').filter(l => l.trim());
    const zip = new JSZip();
    toast.info(`Batch Synthesis Initialized: ${lines.length} assets...`);
    
    // Detect if CSV has headers (Name, Phone, Email, etc)
    const headers = lines[0].toLowerCase().split(/[;,]/);
    const hasVCardHeaders = headers.includes('name') || headers.includes('phone');
    
    for (let i = hasVCardHeaders ? 1 : 0; i < lines.length; i++) {
      const line = lines[i].trim();
      let payload = line;
      let filename = `QR_${i}_${line.slice(0, 10)}`;

      if (hasVCardHeaders) {
        const parts = line.split(/[;,]/);
        const name = parts[headers.indexOf('name')] || 'User';
        const phone = parts[headers.indexOf('phone')] || '';
        const email = parts[headers.indexOf('email')] || '';
        payload = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
        filename = `vCard_${name.replace(/\s+/g, '_')}`;
      }

      const tempQR = new QRCodeStyling({ ...qrStyling.options, data: payload });
      const blob = await tempQR.getRawData(state.exportFormat);
      if (blob) zip.file(`${filename}.${state.exportFormat}`, blob);
    }
    
    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Revo-Smart-Batch.zip`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success('Batch export complete!');
  };

  const handleScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
      const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
      if (imageData) {
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code) {
          dispatch({ type: 'SET_TAB', payload: 'text' });
          dispatch({ type: 'SET_TEXT', payload: code.data });
          toast.success('QR Scanned Successfully!');
        } else {
          toast.error('No QR Code detected');
        }
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => dispatch({ type: 'SET_LOGO', payload: event.target?.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(compiledData);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const colorPresets = ['#6366f1', '#10b981', '#ef4444', '#f59e0b', '#06b6d4', '#d946ef', '#000000'];

  return (
    <div className="h-full bg-[#050505] text-white overflow-y-auto custom-scrollbar px-6 lg:px-12 py-8 select-none" dir="rtl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-10 gap-8">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-indigo-500/10 rounded-[2.5rem] text-indigo-400 border border-indigo-500/20 shadow-[0_0_50px_rgba(99,102,241,0.1)]">
            <QrCode size={32} />
          </div>
          <div>
            <h2 className="text-3xl sm:text-4xl font-black italic tracking-tighter uppercase leading-none">QR Elite <span className="text-indigo-500 not-italic">Ultima</span></h2>
            <div className="flex items-center gap-2 mt-2">
              <Zap size={12} className="text-yellow-400" />
              <span className="text-[9px] text-gray-500 uppercase font-black tracking-[0.4em]">Enterprise Pro Suite / v5.0</span>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-white/5 p-1.5 rounded-[2rem] border border-white/5 overflow-x-auto no-scrollbar max-w-full">
           {[
             { id: 'text', icon: Link, label: 'Text' },
             { id: 'wifi', icon: Wifi, label: 'WiFi' },
             { id: 'vcard', icon: UserCircle2, label: 'vCard' },
             { id: 'email', icon: Mail, label: 'Email' },
             { id: 'batch', icon: FileDown, label: 'Batch' },
             { id: 'scan', icon: ScanLine, label: 'Scan' }
           ].map((tab) => (
             <button
               key={tab.id}
               onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id as TemplateType })}
               className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-[9px] font-black transition-all whitespace-nowrap ${state.activeTab === tab.id ? 'bg-indigo-500 text-white shadow-xl' : 'hover:bg-white/5 text-gray-500'}`}
             >
               <tab.icon size={14} />
               <span className="hidden sm:inline uppercase">{tab.label}</span>
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_460px] gap-10 items-start">
        {/* Left: Engine Dashboard */}
        <div className="space-y-8">
          <AnimatePresence mode="wait">
            <motion.div key={state.activeTab} initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.99 }} className="min-h-[350px] space-y-6">
               {state.activeTab === 'text' && (
                 <>
                    <textarea value={state.text} onChange={(e) => dispatch({ type: 'SET_TEXT', payload: e.target.value })} className="w-full h-52 lg:h-64 bg-white/[0.01] border border-white/5 rounded-[2.5rem] p-8 text-lg font-mono outline-none focus:border-indigo-500/30 transition-all resize-none shadow-inner" placeholder="https://..." />
                    <div className="bg-indigo-500/5 border border-white/5 rounded-[2.5rem] p-8 space-y-6">
                       <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3"><Target size={18} className="text-indigo-400" /><span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">UTM Campaign Builder</span></div>
                          <button onClick={() => dispatch({ type: 'TOGGLE_UTM' })} className={`w-12 h-6 rounded-full relative transition-all ${state.useUTM ? 'bg-indigo-500' : 'bg-white/10'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${state.useUTM ? 'right-1' : 'left-1'}`} /></button>
                       </div>
                       <AnimatePresence>{state.useUTM && (
                         <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="grid grid-cols-1 md:grid-cols-3 gap-4 overflow-hidden">
                            <input value={state.utm.source} onChange={e => dispatch({ type: 'SET_UTM', payload: { source: e.target.value }})} className="bg-black/40 border border-white/10 rounded-xl p-3.5 text-[10px] outline-none" placeholder="Source" />
                            <input value={state.utm.medium} onChange={e => dispatch({ type: 'SET_UTM', payload: { medium: e.target.value }})} className="bg-black/40 border border-white/10 rounded-xl p-3.5 text-[10px] outline-none" placeholder="Medium" />
                            <input value={state.utm.campaign} onChange={e => dispatch({ type: 'SET_UTM', payload: { campaign: e.target.value }})} className="bg-black/40 border border-white/10 rounded-xl p-3.5 text-[10px] outline-none" placeholder="Campaign" />
                         </motion.div>
                       )}</AnimatePresence>
                    </div>
                 </>
               )}
               {state.activeTab === 'wifi' && <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-white/[0.01] p-8 rounded-[2.5rem] border border-white/5"><input value={state.wifi.ssid} onChange={e => dispatch({ type: 'SET_WIFI', payload: { ssid: e.target.value }})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 outline-none focus:border-indigo-500/30" placeholder="SSID" /><input type="password" value={state.wifi.pass} onChange={e => dispatch({ type: 'SET_WIFI', payload: { pass: e.target.value }})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 outline-none" placeholder="Password" /><div className="col-span-full flex gap-2">{['WPA', 'WEP', 'nopass'].map(t => (<button key={t} onClick={() => dispatch({ type: 'SET_WIFI', payload: { type: t }})} className={`flex-1 py-3.5 rounded-xl text-[9px] font-black uppercase ${state.wifi.type === t ? 'bg-indigo-500 shadow-xl' : 'bg-white/5 text-gray-600'}`}>{t}</button>))}</div></div>}
               {state.activeTab === 'vcard' && <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/[0.01] p-8 rounded-[2.5rem] border border-white/5"><input value={state.vcard.name} onChange={e => dispatch({ type: 'SET_VCARD', payload: { name: e.target.value }})} className="bg-black/40 border border-white/5 rounded-xl p-4 outline-none focus:border-indigo-500/30" placeholder="Name" /><input value={state.vcard.phone} onChange={e => dispatch({ type: 'SET_VCARD', payload: { phone: e.target.value }})} className="bg-black/40 border border-white/5 rounded-xl p-4 outline-none" placeholder="Phone" /><input value={state.vcard.email} onChange={e => dispatch({ type: 'SET_VCARD', payload: { email: e.target.value }})} className="bg-black/40 border border-white/5 rounded-xl p-4 outline-none" placeholder="Email" /><input value={state.vcard.company} onChange={e => dispatch({ type: 'SET_VCARD', payload: { company: e.target.value }})} className="bg-black/40 border border-white/5 rounded-xl p-4 outline-none" placeholder="Company" /></div>}
               {state.activeTab === 'batch' && <div className="p-12 bg-indigo-500/5 border border-dashed border-indigo-500/20 rounded-[3.5rem] flex flex-col items-center gap-6 text-center"><FileDown size={48} className="text-indigo-400" /><p className="text-xs text-gray-500 max-w-sm uppercase font-bold tracking-widest leading-relaxed">Smart vCard Batch: Upload CSV (Name, Phone, Email) to generate professional business cards in bulk.</p><input type="file" accept=".csv,.txt" onChange={handleBatchUpload} className="hidden" id="batch-ultima" /><label htmlFor="batch-ultima" className="px-12 py-5 bg-indigo-500 hover:bg-indigo-600 rounded-3xl font-black text-sm text-white cursor-pointer shadow-2xl transition-all">UPLOAD DATABASE</label></div>}
               {state.activeTab === 'scan' && <div className="p-12 bg-purple-500/5 border border-dashed border-purple-500/20 rounded-[3.5rem] flex flex-col items-center gap-6 text-center"><ScanLine size={48} className="text-purple-400" /><p className="text-xs text-gray-500 max-w-sm uppercase font-bold tracking-widest leading-relaxed">Neural OCR Scanner: Decode high-resolution QR assets from image files.</p><input type="file" accept="image/*" onChange={handleScan} className="hidden" id="scan-ultima" /><label htmlFor="scan-ultima" className="px-12 py-5 bg-purple-500 hover:bg-purple-600 rounded-3xl font-black text-sm text-white cursor-pointer shadow-2xl transition-all">INITIALIZE SCANNER</label></div>}
            </motion.div>
          </AnimatePresence>

          {/* Precision Mastering Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {/* Logo Mastering Panel */}
             <div className="p-8 bg-white/[0.015] border border-white/5 rounded-[3rem] space-y-8">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3 text-indigo-400"><ImagePlus size={18} /><span className="text-[10px] font-black uppercase tracking-[0.3em]">Logo Master</span></div>
                   {state.customLogo && <button onClick={() => dispatch({ type: 'SET_LOGO', payload: null })} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all"><Trash2 size={14} /></button>}
                </div>
                
                {state.customLogo ? (
                  <div className="space-y-6">
                     <div className="space-y-4">
                        <div className="flex justify-between items-center px-1"><span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Logo Scale</span><span className="text-[8px] font-black text-indigo-400">{Math.round(state.logoSize * 100)}%</span></div>
                        <input type="range" min="0.1" max="0.45" step="0.05" value={state.logoSize} onChange={e => dispatch({ type: 'SET_LOGO_SIZE', payload: parseFloat(e.target.value)})} className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-indigo-500" />
                     </div>
                     <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                        <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Excavate Dots</span>
                        <button onClick={() => dispatch({ type: 'TOGGLE_EXCAVATE' })} className={`w-12 h-6 rounded-full relative transition-all ${state.excavateLogo ? 'bg-indigo-500' : 'bg-white/10'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${state.excavateLogo ? 'right-1' : 'left-1'}`} /></button>
                     </div>
                  </div>
                ) : (
                  <label htmlFor="logo-main-upload" className="w-full py-10 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center gap-3 hover:bg-white/5 transition-all cursor-pointer"><Upload size={24} className="text-gray-600" /><span className="text-[8px] font-black text-gray-600 uppercase tracking-widest">Upload Brand Identity</span><input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" id="logo-main-upload" /></label>
                )}
             </div>

             {/* CTA Frame Mastering Panel */}
             <div className="p-8 bg-white/[0.015] border border-white/5 rounded-[3rem] space-y-8">
                <div className="flex items-center gap-3 text-emerald-400"><Box size={18} /><span className="text-[10px] font-black uppercase tracking-[0.3em]">CTA Frame Suite</span></div>
                <div className="space-y-6">
                   <div className="grid grid-cols-2 gap-2">
                      {['none', 'classic', 'modern', 'bubble'].map(f => (
                        <button key={f} onClick={() => dispatch({ type: 'SET_CTA_FRAME', payload: f as CTAFrameType })} className={`py-3 rounded-xl text-[8px] font-black uppercase border transition-all ${state.ctaFrame === f ? 'bg-emerald-500 border-emerald-400 shadow-lg' : 'bg-white/5 border-white/5 text-gray-600 hover:bg-white/10'}`}>{f}</button>
                      ))}
                   </div>
                   {state.ctaFrame !== 'none' && (
                     <div className="space-y-3">
                        <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest px-1">Call to Action Text</span>
                        <input value={state.ctaText} onChange={e => dispatch({ type: 'SET_CTA_TEXT', payload: e.target.value.slice(0, 20)})} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-[10px] font-black outline-none focus:border-emerald-500/30" placeholder="e.g. Scan Me" />
                     </div>
                   )}
                </div>
             </div>

             {/* Chromatic & Themes Panel */}
             <div className="p-8 bg-white/[0.015] border border-white/5 rounded-[3rem] space-y-8 col-span-full">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3 text-purple-400"><Sparkles size={18} /><span className="text-[10px] font-black uppercase tracking-[0.3em]">Master Themes & Colors</span></div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                   <div className="space-y-6">
                      <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Preset Themes</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                         {THEMES.map(t => (
                           <button key={t.id} onClick={() => dispatch({ type: 'APPLY_THEME', payload: t })} className="flex flex-col gap-2 p-3 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all">
                              <div className="w-full h-8 rounded-lg flex gap-1 p-1" style={{ background: t.bg }}>
                                 <div className="flex-1 rounded-sm" style={{ background: t.color1 }} /><div className="flex-1 rounded-sm" style={{ background: t.color2 }} />
                              </div>
                              <span className="text-[8px] font-black uppercase text-center">{t.name}</span>
                           </button>
                         ))}
                      </div>
                   </div>
                   <div className="space-y-6">
                      <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Manual Chromatic Control</span>
                      <div className="flex flex-wrap gap-3">
                         {colorPresets.map(c => (
                           <button key={c} onClick={() => dispatch({ type: 'SET_DOTS_COLOR', payload: c })} className={`w-10 h-10 rounded-full border-2 transition-all ${state.dotsColor === c ? 'border-white scale-110 shadow-2xl' : 'border-transparent hover:scale-105'}`} style={{ background: c }} />
                         ))}
                         <input type="color" value={state.dotsColor} onChange={e => dispatch({ type: 'SET_DOTS_COLOR', payload: e.target.value })} className="w-10 h-10 bg-transparent border-none cursor-pointer" />
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* Right Preview - Pro Visualizer */}
        <div className="space-y-8 lg:sticky lg:top-10 flex flex-col items-center">
           <div className="w-full flex flex-col items-center gap-8 bg-white/[0.015] p-10 border border-white/5 rounded-[4rem] backdrop-blur-3xl shadow-[0_40px_100px_rgba(0,0,0,0.7)] relative overflow-hidden group">
              {/* Animated Gradient Background */}
              <div className="absolute -inset-20 blur-[120px] opacity-[0.05] pointer-events-none group-hover:opacity-[0.1] transition-opacity duration-700 animate-pulse" style={{ background: `linear-gradient(135deg, ${state.dotsColor}, ${state.gradientColor2})` }} />
              
              <div className="w-full flex justify-between items-center relative z-10 px-2">
                 <div className="px-5 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[8px] font-black text-indigo-400 uppercase tracking-[0.6em] shadow-lg shadow-indigo-500/10">Ultima Synth</div>
                 <div className="flex gap-1.5 p-1 bg-white/5 rounded-xl border border-white/5">
                    {['png', 'svg', 'webp'].map(f => (
                      <button key={f} onClick={() => dispatch({ type: 'SET_FORMAT', payload: f as FileExtension })} className={`px-2.5 py-1 rounded-lg text-[7px] font-black uppercase transition-all ${state.exportFormat === f ? 'bg-white text-black' : 'text-gray-500 hover:bg-white/5'}`}>{f}</button>
                    ))}
                 </div>
              </div>

              {/* Master Export Container (With CTA Frames) */}
              <div ref={exportRef} className="relative p-0 transition-all duration-500" style={{ transform: state.ctaFrame !== 'none' ? 'scale(1.1)' : 'scale(1)' }}>
                 <div className={`relative flex flex-col items-center gap-4 transition-all duration-500 ${
                   state.ctaFrame === 'classic' ? 'p-8 bg-white rounded-[2rem] border-[12px] border-black shadow-2xl' :
                   state.ctaFrame === 'modern' ? 'p-10 bg-black rounded-[3rem] border-4 border-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.3)]' :
                   state.ctaFrame === 'bubble' ? 'p-8 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-t-[3rem] rounded-b-[1rem] shadow-2xl' : ''
                 }`}>
                    <div className="w-[280px] sm:w-[320px] aspect-square bg-white rounded-2xl flex items-center justify-center p-4 overflow-hidden border-4 border-black/5 shadow-inner">
                       <div ref={qrRef} className="w-full h-full flex items-center justify-center" />
                    </div>
                    {state.ctaFrame !== 'none' && (
                      <div className={`text-center font-black uppercase tracking-tighter italic ${
                        state.ctaFrame === 'classic' ? 'text-black text-2xl' :
                        state.ctaFrame === 'modern' ? 'text-white text-2xl' :
                        state.ctaFrame === 'bubble' ? 'text-white text-3xl py-2' : ''
                      }`}>
                         {state.ctaText}
                      </div>
                    )}
                 </div>
              </div>

              <div className="w-full flex flex-col gap-4 relative z-10 pt-4">
                 <button 
                   onClick={handleDownload}
                   className="w-full py-7 rounded-[3rem] font-black text-white shadow-2xl flex items-center justify-center gap-4 transition-all hover:scale-[1.03] active:scale-95 group relative overflow-hidden"
                   style={{ background: state.useGradient ? `linear-gradient(135deg, ${state.dotsColor}, ${state.gradientColor2})` : state.dotsColor, boxShadow: `0 25px 80px ${state.dotsColor}66` }}
                 >
                   <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                   <Download size={28} className="relative z-10 group-hover:-translate-y-1 transition-transform" />
                   <span className="relative z-10 text-2xl uppercase tracking-tighter italic">Export Master <span className="text-[10px] opacity-60">({state.exportFormat.toUpperCase()})</span></span>
                 </button>
                 
                 <div className="grid grid-cols-2 gap-3">
                    <button onClick={handleCopy} className="py-5 rounded-[2rem] bg-white/5 hover:bg-white/10 text-gray-400 font-bold text-[9px] uppercase tracking-widest border border-white/5 flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl">
                       {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
                       {copied ? 'Copied' : 'Payload'}
                    </button>
                    <label htmlFor="logo-ultimate-upload" className="py-5 rounded-[2rem] bg-white/5 hover:bg-white/10 text-gray-400 font-bold text-[9px] uppercase tracking-widest border border-white/5 flex items-center justify-center gap-3 transition-all cursor-pointer active:scale-95 shadow-xl">
                       <ImageIcon size={18} className="text-purple-400" />
                       <span>Logo</span>
                       <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" id="logo-ultimate-upload" />
                    </label>
                 </div>
              </div>
           </div>

           {/* Dynamic History Stream */}
           <div className="w-full bg-white/[0.015] border border-white/5 rounded-[3rem] p-8 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between px-1">
                 <div className="flex items-center gap-3 text-gray-600"><History size={16} /><span className="text-[10px] font-black uppercase tracking-widest">Synthesis Stream</span></div>
                 <span className="text-[8px] font-black text-indigo-500/40 uppercase tracking-widest">Cloud Persistence Active</span>
              </div>
              <div className="grid grid-cols-5 gap-3">
                 {state.history.length > 0 ? state.history.map((h, i) => (
                   <button key={i} onClick={() => dispatch({ type: 'SET_TEXT', payload: h.text })} className="aspect-square bg-white/[0.03] border border-white/5 rounded-2xl p-1.5 hover:bg-white/10 transition-all flex flex-col items-center justify-center gap-1 group relative overflow-hidden active:scale-90"><div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity" style={{ background: h.dotsColor }} /><div style={{ color: h.dotsColor }}>{h.type === 'wifi' ? <Wifi size={10} /> : h.type === 'vcard' ? <UserCircle2 size={10} /> : <Link size={10} />}</div><span className="text-[6px] font-black text-gray-600 truncate w-full text-center">{h.text.slice(0, 5)}...</span></button>
                 )) : <div className="col-span-full py-8 text-center border-2 border-dashed border-white/5 rounded-[2.5rem] opacity-20"><span className="text-[8px] font-black uppercase tracking-[0.4em]">Empty Synthesis Log</span></div>}
              </div>
           </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        #pro-qr-canvas canvas { width: 100% !important; height: 100% !important; border-radius: 1.5rem; }
      `}} />
    </div>
  );
}
