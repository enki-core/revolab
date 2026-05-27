import React, { useReducer, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import UploadZone from './UploadZone';
import FormatSelector from './FormatSelector';
import ConversionEngine from './ConversionEngine';
import { IMAGE_FORMATS, type ImageFormat, getFileExtension } from './formats';
import { Maximize, Minimize } from 'lucide-react';

interface ConverterState {
  files: File[];
  targetFormat: ImageFormat;
  quality: number;
}

type ConverterAction = 
  | { type: 'UPDATE_FILES'; payload: File[] | ((prev: File[]) => File[]) }
  | { type: 'SET_FIELD'; field: keyof ConverterState; value: any }
  | { type: 'RESET' };

const initialState: ConverterState = {
  files: [],
  targetFormat: IMAGE_FORMATS[0],
  quality: 80,
};

// دالة استرجاع الإعدادات من التخزين المحلي (LocalStorage) لأداء صاروخي وبدون استهلاك Bandwidth
function init(initial: ConverterState): ConverterState {
  const saved = localStorage.getItem('revo_imgconv_prefs');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        ...initial,
        quality: parsed.quality ?? initial.quality,
        targetFormat: IMAGE_FORMATS.find(f => f.extension === parsed.targetFormat) || initial.targetFormat,
      };
    } catch(e) {}
  }
  return initial;
}

function converterReducer(state: ConverterState, action: ConverterAction): ConverterState {
  switch (action.type) {
    case 'UPDATE_FILES':
      return { ...state, files: typeof action.payload === 'function' ? action.payload(state.files) : action.payload };
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export default function ImageConverter() {
  const [state, dispatch] = useReducer(converterReducer, initialState, init);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // حفظ التفضيلات في LocalStorage لسرعة الوصول وحماية الخصوصية
  useEffect(() => {
    const prefs = {
      quality: state.quality,
      targetFormat: state.targetFormat.extension,
    };
    localStorage.setItem('revo_imgconv_prefs', JSON.stringify(prefs));
  }, [state.quality, state.targetFormat]);
  
  // تحميل مسبق (Pre-fetch) صامت لمحرك WASM بمجرد فتح الأداة
  useEffect(() => {
    let worker: Worker;
    // تأخير تحميل محرك WASM الثقيل لـ 3 ثوانٍ حتى تنتهي الواجهة من حركة الفتح السلسة
    const timer = setTimeout(() => {
      worker = new Worker(new URL('/src/pages/index/workers/image.worker.ts', import.meta.url), { type: 'module' });
    }, 3000);
    return () => {
      clearTimeout(timer);
      if (worker) worker.terminate(); // تدمير المحرك عند الإغلاق لمنع استنزاف الرام (RAM)
    };
  }, []);

  // الكشف الذكي عن الصيغة المصدر لتجنب تحويل صورة لنفس صيغتها (Smart Format Filtering)
  const allSameExt = state.files.length > 0 && state.files.every(f => getFileExtension(f.name) === getFileExtension(state.files[0].name));
  const sourceExt = allSameExt ? getFileExtension(state.files[0].name).toLowerCase() : undefined;

  useEffect(() => {
    if (sourceExt && sourceExt === state.targetFormat.extension.toLowerCase()) {
      const webpFormat = IMAGE_FORMATS.find(f => f.extension === 'webp');
      if (webpFormat) dispatch({ type: 'SET_FIELD', field: 'targetFormat', value: webpFormat });
    }
  }, [sourceExt, state.targetFormat.extension]);

  // إغلاق التمرير في الخلفية (Body Scroll Lock) عند تفعيل وضع التركيز
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isFullscreen]);

  // دعم زر ESC للخروج من وضع التركيز كما في البرامج الأصلية
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const enterFullscreen = () => {
    setIsFullscreen(true);
  };

  const exitFullscreen = () => {
    setIsFullscreen(false);
  };

  const isVectorTarget = state.targetFormat.category === 'vector';
  const showQualitySlider = !isVectorTarget; // إظهار شريط الجودة لجميع الصيغ باستثناء الفيكتور
  
  return (
    <div ref={containerRef} dir="rtl">
      {!isFullscreen && (
        <div className="flex flex-col items-center justify-center py-16 px-4 border border-gray-200 dark:border-[#2A2A3A] bg-white dark:bg-[#13131A] rounded-2xl text-center space-y-4 shadow-sm dark:shadow-none">
          <div className="w-20 h-20 bg-[#6C63FF]/10 rounded-full flex items-center justify-center mb-4">
            <Maximize size={40} className="text-[#6C63FF]" />
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">وضع ملء الشاشة مطلوب</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md leading-relaxed">
            هذه الأداة الاحترافية تحتوي على واجهة متقدمة وعناصر دقيقة. يرجى الدخول في وضع ملء الشاشة لعرض جميع العناصر بشكل مميز والحصول على مساحة عمل مثالية.
          </p>
          <button onClick={enterFullscreen} className="mt-6 px-8 py-3.5 bg-[#6C63FF] hover:bg-[#5a52d4] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#6C63FF]/20 flex items-center gap-3 active:scale-95">
            <Maximize size={20} /> الدخول في ملء الشاشة
          </button>
        </div>
      )}
      
      {isFullscreen && createPortal(
        <div className="fixed inset-0 w-screen h-screen z-[9999] bg-gray-50 dark:bg-[#050507] overflow-y-auto p-4 md:p-8" dir="rtl">
        <div className="max-w-5xl mx-auto space-y-4 pb-20">
          <div className="flex flex-col sm:flex-row justify-between items-center bg-white dark:bg-[#13131A] p-4 rounded-2xl border border-gray-200 dark:border-[#2A2A3A] mb-6 shadow-sm dark:shadow-none gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto justify-center sm:justify-start">
               <div className="w-10 h-10 bg-[#6C63FF]/10 rounded-lg flex items-center justify-center shrink-0">
                 <Maximize size={20} className="text-[#6C63FF]" />
               </div>
               <h2 className="text-lg font-bold text-gray-900 dark:text-white truncate">محول الصور المتقدم</h2>
            </div>
            <button onClick={exitFullscreen} className="w-full sm:w-auto px-4 py-2.5 bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white rounded-lg flex items-center justify-center gap-2 transition-colors text-sm font-bold shrink-0">
              <Minimize size={16} /> خروج من ملء الشاشة
            </button>
          </div>

          {state.files.length === 0 ? (
            <UploadZone 
              files={state.files} 
              onFileSelect={(payload) => dispatch({ type: 'UPDATE_FILES', payload })} 
              onClear={() => dispatch({ type: 'RESET' })}
              onRemove={(index) => dispatch({ type: 'UPDATE_FILES', payload: (prev) => prev.filter((_, i) => i !== index) })}
            />
          ) : (
            <div className="space-y-4">
              {/* الآن نرسل الكائن الكامل والمكون سيستطيع قراءة targetFormat.extension بدون أخطاء */}
              <FormatSelector 
                selectedFormat={state.targetFormat} 
                onFormatSelect={(format) => dispatch({ type: 'SET_FIELD', field: 'targetFormat', value: format })} 
                sourceExtension={sourceExt}
              />

          {/* تحكم دقيق في الجودة */}
          {showQualitySlider && (
            <div className="p-5 rounded-2xl border border-gray-200 dark:border-[#2A2A3A] bg-white dark:bg-[#13131A] shadow-sm dark:shadow-none w-full transition-all">
              <div className="flex flex-col mb-4 text-right">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-200">جودة وضغط الصورة</span>
                  <span className="text-xs font-bold px-3 py-1 bg-[#6C63FF]/10 text-[#6C63FF] rounded-lg">{state.quality}%</span>
                </div>
                <span className="text-[11px] text-gray-500 dark:text-gray-400">💡 نصيحة: كلما قللت جودة الصورة، زاد التوفير في مساحة التخزين.</span>
              </div>
              
              {/* أزرار الإعدادات المسبقة لتسهيل الاستخدام */}
              <div className="flex gap-2 mb-5 overflow-x-auto custom-scrollbar pb-2" dir="rtl">
                 {[ {label: 'منخفضة (توفير أقصى)', val: 40}, {label: 'متوسطة (توازن)', val: 60}, {label: 'عالية (موصى به)', val: 80}, {label: 'أصلية (بدون ضغط)', val: 100} ].map(preset => (
                   <button
                     key={preset.val}
                     onClick={() => dispatch({ type: 'SET_FIELD', field: 'quality', value: preset.val })}
                     className={`whitespace-nowrap px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${state.quality === preset.val ? 'bg-[#6C63FF] border-[#6C63FF] text-white shadow-md shadow-[#6C63FF]/20' : 'bg-gray-50 dark:bg-[#0A0A0F] border-gray-200 dark:border-[#3A3A4A] text-gray-600 dark:text-gray-400 hover:border-[#6C63FF]/50 hover:text-[#6C63FF]'}`}
                   >
                     {preset.label}
                   </button>
                 ))}
              </div>

              <input 
                type="range" 
                min="10" max="100" step="5"
                value={state.quality} 
                onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'quality', value: Number(e.target.value) })}
                className="w-full h-2 bg-gray-200 dark:bg-[#2A2A3A] rounded-lg appearance-none cursor-pointer accent-[#6C63FF] hover:accent-[#5a52d4] transition-all"
              />
            </div>
          )}

          <ConversionEngine 
            files={state.files} 
            targetFormat={state.targetFormat} 
            onReset={() => dispatch({ type: 'RESET' })} 
            quality={state.quality}
          />
        </div>
      )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
