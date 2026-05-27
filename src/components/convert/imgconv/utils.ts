export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export interface ConvertOptions {
  quality?: number;
  signal?: AbortSignal;
  autoColorSpace?: boolean;
  onProgress?: (progress: number) => void;
}

export const convertImage = async (
  file: File,
  targetFormat: string,
  options: ConvertOptions,
  keepDimensions: boolean = true
): Promise<Array<{ blob: Blob; filename: string; size: number; duration?: number }>> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (options.signal?.aborted) return reject(new Error('Aborted'));
      
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return reject(new Error('Could not get canvas context'));
      if (options.onProgress) options.onProgress(50); // إعطاء تقدم وهمي بنسبة 50%
      
      ctx.drawImage(img, 0, 0);
      
      const mimeType = targetFormat.toLowerCase() === 'jpg' ? 'image/jpeg' : `image/${targetFormat.toLowerCase()}`;
      const quality = (options.quality || 80) / 100;
      
      canvas.toBlob((blob) => {
        if (options.signal?.aborted) return reject(new Error('Aborted'));
        if (options.onProgress) options.onProgress(100); // اكتمل التحويل بنسبة 100%
        
        if (blob) {
          const baseName = file.name.substring(0, file.name.lastIndexOf('.'));
          resolve([{
            blob,
            filename: `${baseName}.${targetFormat}`,
            size: blob.size,
            duration: 0
          }]);
        } else {
          reject(new Error('Conversion failed'));
        }
      }, mimeType, quality);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    
    img.src = url;
  });
};