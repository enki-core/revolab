export interface ConversionResult {
  blob: Blob;
  filename: string;
  size: number;
  duration: number;
}

export interface ConversionOptions {
  width?: number;
  height?: number;
  quality?: number;
  fit?: 'fill' | 'contain' | 'cover';
  dpi?: number;
  autoColorSpace?: boolean;
  extractLayers?: boolean;
  targetFileSize?: number;
  signal?: AbortSignal;
  onProgress?: (percent: number) => void;
}

export async function convertImage(
  file: File,
  targetExtension: string,
  options?: ConversionOptions,
  keepDimensions: boolean = false
): Promise<ConversionResult[]> {
  const startTime = performance.now();
  
  let fileToProcess = file;
  if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    try {
      const svgUrl = URL.createObjectURL(file);
      const img = new window.Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = svgUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1024;
      canvas.height = img.naturalHeight || 1024;
      const ctx = canvas.getContext('2d');
      if (ctx) {
         ctx.drawImage(img, 0, 0);
         const rasterBlob = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/png'));
         if (rasterBlob) {
           fileToProcess = new File([rasterBlob], file.name.replace(/\.svg$/i, '.png'), { type: 'image/png' });
         }
      }
      URL.revokeObjectURL(svgUrl);
    } catch (e) {
      console.warn("تعذر رسم الـ SVG محلياً، سيتم المحاولة بالصيغة الأصلية", e);
    }
  }

  return new Promise((resolve, reject) => {
    if (options?.signal?.aborted) return reject(new DOMException("تم الإلغاء", "AbortError"));

    const worker = new Worker(new URL('../pages/image.worker.ts', import.meta.url), { type: 'module' });
    const onAbort = () => { worker.terminate(); reject(new DOMException("تم الإلغاء", "AbortError")); };
    if (options?.signal) options.signal.addEventListener('abort', onAbort);

    worker.onmessage = (e) => {
      if (options?.signal) options.signal.removeEventListener('abort', onAbort);
      if (e.data.type === 'progress') { options?.onProgress?.(e.data.percent); return; }
      worker.terminate();
      if (e.data.error) reject(new Error(e.data.error));
      else resolve(e.data.blobs.map((blob: Blob, index: number) => ({
          blob, filename: `${file.name.replace(/\.[^.]+$/, "")}${e.data.blobs.length > 1 ? `_${index + 1}` : ''}.${targetExtension.toLowerCase()}`, size: blob.size, duration: performance.now() - startTime
      })));
    };
    worker.onerror = (err) => { if (options?.signal) options.signal.removeEventListener('abort', onAbort); worker.terminate(); reject(err); };
    worker.postMessage({ file: fileToProcess, targetExtension, options: { width: options?.width, height: options?.height, quality: options?.quality, fit: options?.fit, dpi: options?.dpi, autoColorSpace: options?.autoColorSpace !== false, extractLayers: options?.extractLayers, targetFileSize: options?.targetFileSize }, keepDimensions });
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}