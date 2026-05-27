import { useCallback, useState, useRef, useEffect } from "react";
import { Upload, FileImage, Image as ImageIcon, Trash2, GripVertical } from "lucide-react";
import { formatFileSize, getFileExtension, verifyImageSignature } from "./formats";

interface UploadZoneProps {
  files: File[];
  onFileSelect: (files: File[]) => void;
  onClear: () => void;
  onRemove: (index: number) => void;
}

export default function UploadZone({ files, onFileSelect, onRemove }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState<false | 'valid' | 'invalid'>(false);
  const [error, setError] = useState<string | null>(null);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const inputRef = useRef<HTMLInputElement>(null);

  const getFileId = (f: File) => `${f.name}-${f.size}-${f.lastModified}`;

  // مراقبة عملية اللصق (Paste) لالتقاط الصور من الحافظة
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) pastedFiles.push(file);
        }
      }

      if (pastedFiles.length > 0) processFiles(pastedFiles);
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [files]);

  // توليد مصغرات (Thumbnails) حقيقية وإدارة الذاكرة بصرامة
  useEffect(() => {
    const newPreviews: Record<string, string> = { ...previews };
    files.forEach(f => {
      // منع استنزاف الذاكرة: لا نُنشئ روابط لصور TIFF و BMP لأن المتصفح لن يعرضها داخل <img> على أية حال
      const id = getFileId(f);
      const isPreviewable = f.type.startsWith('image/') && !['image/tiff', 'image/bmp', 'image/psd'].includes(f.type);
      if (isPreviewable && !newPreviews[id]) newPreviews[id] = URL.createObjectURL(f);
    });
    setPreviews(newPreviews);

    // مسح الـ ObjectURL من الذاكرة العشوائية للصور التي أزالها المستخدم
    Object.keys(newPreviews).forEach(id => {
      if (!files.find(f => getFileId(f) === id)) {
        URL.revokeObjectURL(newPreviews[id]);
        delete newPreviews[id];
      }
    });
  }, [files]);

  const processFiles = async (selectedFiles: File[]) => {
    let currentFiles = selectedFiles;
    const availableSlots = 20 - files.length;
    
    if (currentFiles.length > availableSlots) {
      setError(`تم قبول ${availableSlots} صور فقط للوصول للحد الأقصى (20). تم تجاهل الباقي لحماية جهازك.`);
      currentFiles = currentFiles.slice(0, availableSlots); // قَص الزائد بذكاء
    } else {
      setError(null);
    }
    
    if (currentFiles.length === 0) return;

    const validFiles: File[] = [];
    
    for (let file of currentFiles) {
      // دعم سحري لصور الآيفون (HEIC): تحويلها برمجياً إلى JPG داخل المتصفح قبل معالجتها
      if (file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
        setError("جاري معالجة وتجهيز صور الآيفون (HEIC)...");
        try {
          if (!(window as any).heic2any) {
            await new Promise((resolve, reject) => {
              const script = document.createElement('script');
              script.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
              script.onload = () => resolve(true);
              script.onerror = reject;
              document.head.appendChild(script);
            });
          }
          const convertedBlob = await (window as any).heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
          const finalBlob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
          file = new File([finalBlob], file.name.replace(/\.heic$|\.heif$/i, '.jpg'), { type: 'image/jpeg' });
        } catch (e) {
          setError(`فشل قراءة ملف الآيفون: ${file.name}`);
          continue;
        }
      }

      const validation = await verifyImageSignature(file);
      if (validation.isValid) {
        validFiles.push(file);
      } else {
        setError(`⚠️ ${file.name}: ${validation.error}`);
      }
    }
    
    if (validFiles.length > 0) {
      onFileSelect((prev: File[]) => [...prev, ...validFiles]); // دمج الملفات بدلاً من استبدالها
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    // تغذية راجعة بصرية سحرية: التحقق من نوع الملفات المسحوبة قبل إفلاتها
    const items = Array.from(e.dataTransfer.items);
    const hasInvalid = items.some(item => item.kind === 'file' && !item.type.startsWith('image/'));
    setIsDragging(hasInvalid ? 'invalid' : 'valid');
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) processFiles(droppedFiles);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];
    if (selectedFiles.length > 0) processFiles(selectedFiles);
  };

  return (
    <div className="w-full space-y-6">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative w-full rounded-3xl border-2 border-dashed cursor-pointer transition-all duration-300 ease-out group ${
          isDragging === 'valid' ? "border-[#6C63FF] bg-[#6C63FF]/5 scale-[1.01]" : 
          isDragging === 'invalid' ? "border-red-500 bg-red-500/5 scale-[1.01]" : 
          "border-gray-300 dark:border-[#2A2A3A] bg-gray-50 dark:bg-[#13131A] hover:border-[#6C63FF]/50"
        }`}
      >
        <input ref={inputRef} type="file" multiple accept="image/*,.heic,.heif" onChange={handleInputChange} className="hidden" />
        <div className="flex flex-col items-center justify-center py-12 px-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5 bg-white dark:bg-[#1A1A25] shadow-sm dark:shadow-none group-hover:bg-[#6C63FF]/10 transition-all">
            <Upload className="w-8 h-8 text-[#6C63FF]" />
          </div>
          <p className="text-gray-900 dark:text-[#F0F0F5] font-semibold text-base mb-1">
            {isDragging === 'invalid' ? "هذا الملف غير مدعوم!" : isDragging === 'valid' ? "أفلت الصور الآن!" : "اسحب الصور، الصقها (Ctrl+V) أو اضغط للاختيار"}
          </p>
          <p className="text-gray-500 dark:text-[#55556A] text-sm">يمكنك تحديد عدة صور معاً</p>
        </div>
      </div>

      {error && (
        <div className="p-3 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl text-right">{error}</div>
      )}

      {files.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {files.map((file, index) => {
            const fileId = getFileId(file);
            return (
            <div 
              key={index} 
              draggable
              onDragStart={(e) => { e.stopPropagation(); setDraggedItemIndex(index); }}
              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
              onDrop={(e) => {
                e.preventDefault(); e.stopPropagation();
                if (draggedItemIndex === null || draggedItemIndex === index) return;
                const newFiles = [...files];
                const [draggedFile] = newFiles.splice(draggedItemIndex, 1);
                newFiles.splice(index, 0, draggedFile);
                onFileSelect(newFiles as any);
                setDraggedItemIndex(null);
              }}
              onDragEnd={() => setDraggedItemIndex(null)}
              className={`flex items-center gap-3 p-4 rounded-2xl border bg-white dark:bg-[#13131A] shadow-sm dark:shadow-none transition-all cursor-move group ${draggedItemIndex === index ? 'opacity-40 border-[#6C63FF] scale-95' : 'border-gray-200 dark:border-[#2A2A3A] hover:border-[#6C63FF]/30'}`}
            >
              <GripVertical className="w-4 h-4 text-gray-600 opacity-50 group-hover:opacity-100 transition-opacity cursor-grab" />
              <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-[#0A0A0F] border border-gray-200 dark:border-[#2A2A3A] flex items-center justify-center overflow-hidden">
                {previews[fileId] ? (
                  <img src={previews[fileId]} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <FileImage className="w-6 h-6 text-[#6C63FF]" />
                )}
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-gray-900 dark:text-[#F0F0F5] font-medium text-xs truncate">{file.name}</p>
                <p className="text-[10px] text-gray-500 dark:text-[#55556A]">{formatFileSize(file.size)} • {getFileExtension(file.name)}</p>
              </div>
              <button onClick={() => onRemove(index)} className="p-2 text-[#55556A] hover:text-red-400 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )})}
        </div>
      )}
    </div>
  );
}
