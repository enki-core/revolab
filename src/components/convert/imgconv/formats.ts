export interface ImageFormat {
  id: string;
  extension: string;
  label: string;
  category: string;
  supported: boolean;
  mime: string;
}

export const IMAGE_FORMATS: ImageFormat[] = [
  {
    id: "png",
    extension: "png",
    label: "PNG",
    category: "raster",
    supported: true,
    mime: "image/png"
  },
  {
    id: "jpg",
    extension: "jpg",
    label: "JPG",
    category: "raster",
    supported: true,
    mime: "image/jpeg"
  },
  {
    id: "jpeg",
    extension: "jpeg",
    label: "JPEG",
    category: "raster",
    supported: true,
    mime: "image/jpeg"
  },
  {
    id: "webp",
    extension: "webp",
    label: "WebP",
    category: "web",
    supported: true,
    mime: "image/webp"
  },
  {
    id: "avif",
    extension: "avif",
    label: "AVIF",
    category: "web",
    supported: true,
    mime: "image/avif"
  },
  {
    id: "gif",
    extension: "gif",
    label: "GIF",
    category: "raster",
    supported: true,
    mime: "image/gif"
  },
  {
    id: "svg",
    extension: "svg",
    label: "SVG Vector",
    category: "vector",
    supported: true,
    mime: "image/svg+xml"
  },
  {
    id: "tiff",
    extension: "tiff",
    label: "TIFF",
    category: "pro",
    supported: true,
    mime: "image/tiff"
  },
  {
    id: "bmp",
    extension: "bmp",
    label: "BMP",
    category: "pro",
    supported: true,
    mime: "image/bmp"
  },
  {
    id: "ico",
    extension: "ico",
    label: "ICO Icon",
    category: "web",
    supported: true,
    mime: "image/x-icon"
  }
];

export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getFileExtension(filename: string): string {
    const ext = filename.split('.').pop();
    if (ext === filename) {
        return '';
    }
    return (ext || '').toUpperCase();
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 ميجابايت الحد الأقصى

let domPurifyPromise: Promise<void> | null = null; // قفل لمنع تكرار التحميل

// التحقق من البصمة الرقمية (Magic Numbers) للأمان
export async function verifyImageSignature(file: File): Promise<{ isValid: boolean; error?: string }> {
    if (file.size === 0) return { isValid: false, error: "الملف فارغ ويحتوي على 0 بايت." };
    if (file.size > MAX_FILE_SIZE) return { isValid: false, error: `حجم الملف ${formatFileSize(file.size)} يتجاوز الحد الأقصى المسموح (50MB).` };
    
    // تنظيف ملفات SVG من ثغرات XSS
    if (file.type === 'image/svg+xml') {
        try {
            const text = await file.text();
            
            // تحميل مكتبة DOMPurify ديناميكياً من الخادم لتفادي أخطاء Vite وتقليل الحجم
            if (!(window as any).DOMPurify) {
                if (!domPurifyPromise) {
                    domPurifyPromise = new Promise((resolve) => {
                        const script = document.createElement('script');
                        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.0.6/purify.min.js';
                        script.onload = () => resolve();
                        script.onerror = () => {
                            console.warn("CSP Blocked DOMPurify CDN. Falling back to native regex sanitizer.");
                            resolve(); // نستمر في التنفيذ ولا نوقف التطبيق لكي لا يتجمد الرفع
                        };
                        document.head.appendChild(script);
                    });
                }
                await domPurifyPromise;
            }
            const DOMPurify = (window as any).DOMPurify;

            let isSafe = true;
            if (DOMPurify) {
                const cleanText = DOMPurify.sanitize(text, { USE_PROFILES: { svg: true } });
                if (cleanText.trim().length !== text.trim().length || text.includes('<script')) {
                    isSafe = false;
                }
            } else {
                return { isValid: false, error: "فشل تحميل نظام الأمان (DOMPurify). لأجل حمايتك، لا يمكننا قبول ملفات SVG حالياً." };
            }
            
            if (!isSafe) {
                return { isValid: false, error: "تم حظر ملف SVG لاحتوائه على أكواد خبيثة (XSS)." };
            }
            return { isValid: true };
        } catch {
            return { isValid: false, error: "فشل المتصفح في قراءة محتوى ملف الـ SVG." };
        }
    }

    const buffer = await file.slice(0, 4).arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    
    // التواقيع الشائعة للصور
    // 89504E47: PNG, FFD8FFE0/FFD8FFE1: JPEG, 47494638: GIF, 424D: BMP, 00000100: ICO
    if (hex.startsWith('89504E47') || hex.startsWith('FFD8FF') || hex.startsWith('47494638') || hex.startsWith('424D') || hex.startsWith('00000100') || hex.startsWith('00000200')) {
        return { isValid: true };
    }
    
    // WEBP / AVIF تبدأ بـ RIFF أو ftyp
    if (hex === '52494646') return { isValid: true }; // RIFF (WEBP)
    if (hex === '52494646' || hex === '00000018' || hex === '0000001C' || hex === '00000020') {
        // ftyp (AVIF / HEIC)
        return { isValid: true };
    }

    return { isValid: false, error: "بصمة الملف (Magic Number) لا تتطابق مع امتدادات الصور الصالحة." };
}