import React, { useState, useRef, useEffect } from "react";
import { Download, Loader2, Zap, RotateCcw, FileDown, AlertCircle, CheckCircle2, XOctagon, Hourglass, Trash2, FileText } from "lucide-react";
import { type ImageFormat, formatFileSize } from "@/components/convert/imgconv/formats";
import { convertImage, downloadBlob } from "@/components/convert/imgconv/utils"; // تأكد من أن الدوال موجودة في هذا الملف
import { toast } from "sonner";

interface ConversionEngineProps {
  files: File[];
  targetFormat: ImageFormat;
  onReset: () => void;
  quality?: number;
}

interface ExtendedResult {
  id: number;
  filename?: string;
  size?: number;
  duration?: number;
  originalName: string;
  status: 'pending' | 'converting' | 'success' | 'failed';
  errorMsg?: string;
  objectUrl?: string;
  originalSize?: number;
  progress: number;
}

// مكون منعزل ومعزول (Memoized) لمنع اختناق المتصفح (Re-render Hell) أثناء التحديث المستمر لشريط التقدم
const ResultItem = React.memo(({ res, onRemove }: { res: ExtendedResult, onRemove: (id: number) => void }) => {
  return (
    <div className={`flex justify-between items-center p-3.5 bg-white dark:bg-[#13131A] border shadow-sm dark:shadow-none rounded-xl transition-colors ${res.status === 'failed' ? 'border-red-300 dark:border-red-500/30 bg-red-50 dark:bg-red-500/5' : res.status === 'converting' ? 'border-[#6C63FF]/30 dark:border-[#6C63FF]/40 bg-[#6C63FF]/5' : 'border-gray-200 dark:border-[#1e1e2e]'}`}>
      <div className="text-right flex-1 min-w-0 ml-4">
        <p className={`text-xs font-medium truncate ${res.status === 'failed' ? 'text-red-500 dark:text-red-400' : 'text-gray-900 dark:text-gray-200'}`} dir="ltr">
          {res.status === 'success' ? res.filename : res.originalName}
        </p>
        {res.status === 'success' ? (() => {
          const origSize = res.originalSize || 0;
          const newSize = res.size || 0;
          const diff = origSize - newSize;
          const isSaved = diff > 0;
          const percent = origSize > 0 ? Math.abs(Math.round((diff / origSize) * 100)) : 0;
          
          return (
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <p className="text-[10px] text-[#10B981] flex items-center gap-1 font-mono"><CheckCircle2 size={10}/> {formatFileSize(newSize)}</p>
              {origSize > 0 && newSize !== origSize && (
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold tracking-wider ${isSaved ? 'bg-[#10B981]/10 text-[#10B981]' : 'bg-red-500/10 text-red-400'}`}>
                  {isSaved ? `وفرت ${percent}%` : `أكبر بـ ${percent}%`}
                </span>
              )}
            </div>
          );
        })() : res.status === 'failed' ? (
          <p className="text-[10px] text-red-500 flex items-center gap-1 mt-1.5"><AlertCircle size={10}/> {res.errorMsg}</p>
        ) : res.status === 'converting' ? (
          <div className="mt-2 w-full flex items-center gap-2 pr-2">
            <div className="h-1 flex-1 bg-gray-200 dark:bg-[#2A2A3A] rounded-full overflow-hidden relative">
              <div id={`progress-bar-${res.id}`} className="h-full bg-[#6C63FF] transition-all duration-75" style={{ width: `${res.progress}%` }}></div>
            </div>
            <span id={`progress-text-${res.id}`} className="text-[10px] text-[#6C63FF] font-mono">{res.progress}%</span>
          </div>
        ) : (
          <p className="text-[10px] text-gray-500 mt-1.5 flex items-center gap-1"><Hourglass size={10} /> في طابور الانتظار...</p>
        )}
      </div>
      
      <div className="flex gap-2 mr-2">
        {res.status === 'success' && res.objectUrl && (
          <a href={res.objectUrl} download={res.filename} className="p-2 bg-[#6C63FF]/10 text-[#6C63FF] rounded-lg hover:bg-[#6C63FF] hover:text-white transition-all cursor-pointer" title="تنزيل">
            <Download size={14} />
          </a>
        )}
        {(res.status === 'success' || res.status === 'failed') && (
          <button onClick={() => onRemove(res.id)} className="p-2 bg-red-100 dark:bg-red-500/10 text-red-500 dark:text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all cursor-pointer" title="حذف وتنظيف الذاكرة">
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
});

let html2pdfPromise: Promise<void> | null = null; // قفل لمنع تكرار التحميل

export default function ConversionEngine({ files, targetFormat, onReset, quality }: ConversionEngineProps) {
  const [results, setResults] = useState<ExtendedResult[]>([]);
  const [processedCount, setProcessedCount] = useState<number>(0);
  const [isConverting, setIsConverting] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const resultsRef = useRef(results);

  useEffect(() => { resultsRef.current = results; }, [results]);

  // تنظيف العمليات وإخلاء الذاكرة (Garbage Collection) عند تفكيك المكون
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      resultsRef.current.forEach(res => { if (res.objectUrl) URL.revokeObjectURL(res.objectUrl); });
    };
  }, []);

  // حماية التطبيق من الإغلاق العرضي والتحديث الخطأ أثناء معالجة الصور
  useEffect(() => {
    if (!isConverting) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ''; // سيظهر متصفح المستخدم رسالة تحذير قياسية
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isConverting]);

  const startConversion = async () => {
    setIsConverting(true);
    setProcessedCount(0);

    // تهيئة جميع الصور في حالة الانتظار لظهورها فوراً في القائمة
    const initialResults: ExtendedResult[] = files.map((f, i) => ({
      id: i,
      originalName: f.name,
      originalSize: f.size,
      status: 'pending',
      progress: 0
    }));
    setResults(initialResults);
    
    // التزامن الديناميكي: القراءة من أنوية المعالج (Enterprise Concurrency)
    const CONCURRENCY = navigator.hardwareConcurrency || 4; 
    
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    try {
      for (let i = 0; i < files.length; i += CONCURRENCY) {
        if (signal.aborted) break;
        const batch = files.slice(i, i + CONCURRENCY);
        
        const batchPromises = batch.map(async (file, batchIndex) => {
          const fileIdx = i + batchIndex;
          // تحديث حالة الصورة الحالية إلى "جاري التحويل"
          setResults(prev => prev.map(r => r.id === fileIdx ? { ...r, status: 'converting', progress: 10 } : r));

          try {
            // المعالجة مع إعدادات افتراضية آمنة للمستخدم العادي
            const resArray = await convertImage(file, targetFormat.extension, { 
              quality, signal, autoColorSpace: true,
              onProgress: (p) => {
                // تحديث الـ DOM مباشرة (Bypass React) لأداء صاروخي ويقضي على الـ Re-render Hell!
                const progressBar = document.getElementById(`progress-bar-${fileIdx}`);
                const progressText = document.getElementById(`progress-text-${fileIdx}`);
                if (progressBar && progressText) {
                  progressBar.style.width = `${p}%`;
                  progressText.innerText = `${p}%`;
                }
              }
            }, true); // true = الاحتفاظ دائمًا بالأبعاد الأصلية
            
            setResults(prev => {
              const filtered = prev.filter(r => r.id !== fileIdx); // إزالة العنصر الوهمي (جاري التحويل)
              const newItems = resArray.map((resItem, subIdx) => {
                const objectUrl = URL.createObjectURL(resItem.blob);
                return {
                  id: Math.random(), // معرّف فريد لتجنب التضارب للصور المستخرجة المتعددة
                  filename: resItem.filename,
                  size: resItem.size,
                  duration: resItem.duration,
                  // لم نعد نحتفظ بالـ Blob في الـ State لإنقاذ الذاكرة (Memory Architecture Fix)
                  originalName: resArray.length > 1 ? `${file.name} (إطار ${subIdx + 1})` : file.name,
                  originalSize: file.size,
                  status: 'success' as const,
                  progress: 100,
                  objectUrl
                };
              });
              return [...filtered, ...newItems];
            });
          } catch (error: any) {
            if (error.name !== 'AbortError') {
              setResults(prev => prev.map(r => r.id === fileIdx ? { ...r, status: 'failed', errorMsg: 'فشل التحويل', progress: 0 } : r));
            }
          }
        });

        await Promise.all(batchPromises);
        if (signal.aborted) break;
        setProcessedCount(prev => prev + batch.length);
      }
      

    } catch (error) {
      console.error(error);
    } finally {
      setIsConverting(false);
    }
  };

  const cancelConversion = () => {
    abortControllerRef.current?.abort();
    setIsConverting(false);
  };

  const handleDownloadAll = async () => {
    const successResults = results.filter(r => r.status === 'success' && r.objectUrl);
    if (successResults.length === 0) {
      toast.error("لا توجد صور جاهزة للتحميل.");
      return;
    }
    
    if (successResults.length === 1) {
      try {
        const res = await fetch(successResults[0].objectUrl!);
        const singleBlob = await res.blob();
        downloadBlob(singleBlob, successResults[0].filename!);
        toast.success("تم تنزيل الصورة بنجاح!");
      } catch (e) {
        console.error("فشل تحميل الصورة:", successResults[0].filename);
      }
      return;
    }

    toast.info("جاري تجهيز ملف مضغوط (ZIP) لجميع الصور...");
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      
      const fetchPromises = successResults.map(async (res) => {
        const response = await fetch(res.objectUrl!);
        const blob = await response.blob();
        zip.file(res.filename!, blob);
      });
      
      await Promise.all(fetchPromises);
      
      // توليد ملف الـ ZIP بوضع "STORE" (بدون ضغط) لتجنب تجمد المتصفح
      const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      downloadBlob(zipBlob, `Revo_Images_${Date.now()}.zip`);
      toast.success("تم تنزيل جميع الصور في ملف واحد!");
    } catch (e) {
      console.error("خطأ في توليد ZIP:", e);
      toast.error("حدث خطأ أثناء تجميع الصور.");
    }
  };

  const handleResetWithCleanup = () => {
    // تنظيف الذاكرة بشكل صارم لتفادي تسريب الذاكرة (Memory Leak)
    results.forEach(res => {
      if (res.objectUrl) URL.revokeObjectURL(res.objectUrl);
    });
    onReset();
  };

  const handleRemoveResult = (id: number) => {
    setResults(prev => {
      const item = prev.find(r => r.id === id);
      if (item?.objectUrl) URL.revokeObjectURL(item.objectUrl); // تنظيف الذاكرة
      return prev.filter(r => r.id !== id);
    });
  };

  const handleDownloadReport = async () => {
    const successResults = results.filter(r => r.status === 'success');
    if (successResults.length === 0) {
      toast.error("لا توجد صور محولة لتوليد التقرير.");
      return;
    }

    try {
      toast.info("جاري إعداد تقرير PDF...");
      
      // تحميل مكتبة html2pdf.js من CDN ديناميكياً لتفادي أخطاء Vite ولتقليل حجم الموقع بشكل مذهل
      if (!(window as any).html2pdf) {
        if (!html2pdfPromise) {
          html2pdfPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("فشل تحميل مكتبة PDF من الخادم الخارجي"));
            document.head.appendChild(script);
          });
        }
        await html2pdfPromise;
      }
      const html2pdf = (window as any).html2pdf;

      const totalOriginal = successResults.reduce((acc, r) => acc + (r.originalSize || 0), 0);
      const totalNew = successResults.reduce((acc, r) => acc + (r.size || 0), 0);
      const saved = totalOriginal - totalNew;
      const savedPercent = totalOriginal > 0 ? Math.max(0, Math.round((saved / totalOriginal) * 100)) : 0;

      // قالب التقرير
      const element = document.createElement('div');
      element.innerHTML = `
        <div style="padding: 40px; font-family: system-ui, -apple-system, sans-serif; direction: rtl; text-align: right; color: #111;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #6C63FF; margin: 0; font-size: 28px;">تقرير تحويل ومعالجة الصور</h1>
            <p style="color: #888; margin-top: 5px;">Revo Lab - ${new Date().toLocaleString('ar-SA')}</p>
          </div>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 12px; margin-bottom: 30px;">
            <h3 style="margin-top: 0; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">ملخص العملية</h3>
            <ul style="list-style: none; padding: 0; margin: 0; line-height: 2;">
              <li><b>عدد الصور:</b> ${successResults.length} صورة تمت بنجاح</li>
              <li><b>الحجم قبل التحويل:</b> ${formatFileSize(totalOriginal)}</li>
              <li><b>الحجم بعد التحويل:</b> ${formatFileSize(totalNew)}</li>
              <li><b>إجمالي المساحة الموفرة:</b> <span style="color: #10B981; font-weight: bold; background: #d1fae5; padding: 2px 8px; border-radius: 4px;">${formatFileSize(saved > 0 ? saved : 0)} (${savedPercent}%)</span></li>
            </ul>
          </div>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 12px; margin-bottom: 30px;">
            <h3 style="margin-top: 0; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">الإعدادات المطبقة</h3>
            <ul style="list-style: none; padding: 0; margin: 0; line-height: 2; display: flex; flex-wrap: wrap; gap: 20px;">
              <li style="flex: 1 1 40%;"><b>الصيغة الهدف:</b> ${targetFormat.label} (${targetFormat.extension.toUpperCase()})</li>
              <li style="flex: 1 1 40%;"><b>مستوى الجودة:</b> ${quality || 80}%</li>
              <li style="flex: 1 1 40%;"><b>الأبعاد المخصصة:</b> ${keepDimensions ? 'الاحتفاظ بالأصلية' : (customWidth || 'تلقائي') + ' × ' + (customHeight || 'تلقائي')}</li>
              <li style="flex: 1 1 40%;"><b>استخراج الطبقات:</b> ${extractLayers ? 'مفعل' : 'معطل'}</li>
            </ul>
          </div>
          <h3 style="color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px; margin-bottom: 15px;">قائمة الملفات المعالجة</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <thead>
              <tr style="background-color: #e5e7eb; text-align: right;">
                <th style="padding: 10px; border-bottom: 2px solid #d1d5db;">اسم الملف</th>
                <th style="padding: 10px; border-bottom: 2px solid #d1d5db;">الحجم الأصلي</th>
                <th style="padding: 10px; border-bottom: 2px solid #d1d5db;">النتيجة</th>
              </tr>
            </thead>
            <tbody>
              ${successResults.map(r => `
                <tr style="border-bottom: 1px solid #e5e7eb;">
                  <td style="padding: 10px; max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" dir="ltr" align="right">${r.originalName}</td>
                  <td style="padding: 10px; font-family: monospace;" dir="ltr" align="right">${formatFileSize(r.originalSize || 0)}</td>
                  <td style="padding: 10px; font-family: monospace; color: ${(r.originalSize || 0) > (r.size || 0) ? '#10B981' : '#EF4444'}; font-weight: bold;" dir="ltr" align="right">${formatFileSize(r.size || 0)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;

      const opt = { margin: 0.3, filename: `Revo_Image_Report_${Date.now()}.pdf`, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' } };
      html2pdf().set(opt).from(element).save();
    } catch (e) {
      console.error(e);
      toast.error("فشل توليد التقرير. يرجى التأكد من تثبيت مكتبة html2pdf.js");
    }
  };

  return (
    <div className="w-full space-y-4">
      {results.length === 0 && !isConverting && (
        <button
          onClick={startConversion}
          className="w-full flex items-center justify-center gap-3 px-6 py-5 rounded-2xl bg-[#6C63FF] hover:bg-[#5a52d4] text-white font-bold text-lg shadow-xl active:scale-95 transition-all"
        >
          <Zap size={20} />
          بدء تحويل {files.length} صور إلى {targetFormat.extension.toUpperCase()}
        </button>
      )}

      {isConverting && (
        <div className="w-full rounded-2xl border border-gray-200 dark:border-[#1e1e2e] bg-white dark:bg-[#13131A] shadow-sm dark:shadow-none p-6 space-y-4">
          <div className="flex justify-between items-start text-sm">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <Loader2 className="animate-spin text-[#6C63FF]" />
                <span className="text-gray-700 dark:text-gray-300">جاري المعالجة بقوة {navigator.hardwareConcurrency || 4} أنوية...</span>
              </div>
              <span className="text-xs text-gray-500">تم الانتهاء من ({processedCount} من {files.length})</span>
            </div>
            <span className="font-mono text-[#6C63FF]">{Math.round((processedCount / files.length) * 100)}%</span>
          </div>
          <div className="w-full h-2 bg-gray-100 dark:bg-[#0A0A0F] rounded-full overflow-hidden">
            <div className="h-full bg-[#6C63FF] transition-all duration-300" style={{ width: `${(processedCount / files.length) * 100}%` }} />
          </div>
          <button onClick={cancelConversion} className="w-full mt-2 py-2 flex justify-center items-center gap-2 rounded-xl border border-red-500/20 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-xs font-bold transition-all">
            <XOctagon size={14} /> إيقاف العملية
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div className="w-full space-y-4">
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
            {results.map((res, idx) => (
              <ResultItem key={res.id} res={res} onRemove={handleRemoveResult} />
            ))}
          </div>

          {!isConverting && (
            <div className="flex gap-2">
              <button onClick={handleDownloadAll} className="flex-1 flex items-center justify-center gap-2 py-4 bg-[#10B981] text-white rounded-xl text-sm font-bold">
                <FileDown size={18} /> تحميل جميع الصور
              </button>
              <button onClick={handleDownloadReport} className="p-4 bg-gray-50 dark:bg-[#1A1A25] border border-gray-200 dark:border-[#2A2A3A] rounded-xl text-gray-500 dark:text-gray-400 hover:text-[#6C63FF] hover:bg-[#6C63FF]/10 dark:hover:bg-[#6C63FF]/10 hover:border-[#6C63FF]/30 dark:hover:border-[#6C63FF]/30 transition-all shadow-sm dark:shadow-none" title="تنزيل تقرير الإحصائيات (PDF)">
                <FileText size={18} />
              </button>
              <button onClick={handleResetWithCleanup} className="p-4 bg-gray-50 dark:bg-[#1A1A25] border border-gray-200 dark:border-[#2A2A3A] rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-red-50 dark:hover:bg-red-500/10 hover:border-red-300 dark:hover:border-red-500/30 hover:text-red-500 dark:hover:text-red-400 transition-all shadow-sm dark:shadow-none" title="مسح وبدء من جديد">
                <RotateCcw size={18} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
