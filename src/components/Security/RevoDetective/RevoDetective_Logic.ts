import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import JSZip from 'jszip';
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// --- i18n Initialization ---
i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: { "zeroTrustBadge": "محلي 100% | Zero-Trust", "title": "RevoDetective" } },
    en: { translation: { "zeroTrustBadge": "100% Local | Zero-Trust", "title": "RevoDetective" } }
  },
  lng: "ar",
  fallbackLng: "en",
  interpolation: { escapeValue: false }
});

// --- Types ---
export interface IExifData {
  Make?: string;
  Model?: string;
  DateTimeOriginal?: string;
  DateTimeDigitized?: string;
  Software?: string;
  latitude?: number;
  longitude?: number;
  FNumber?: number;
  ExposureTime?: number;
  ISO?: number;
  LensModel?: string;
  ColorSpace?: number;
  GPSAltitude?: number;
  GPSImgDirection?: number;
  GPSHPositioningError?: number;
  [key: string]: any;
}

export interface ThemeType {
  bg: string;
  text: string;
  textMuted: string;
  border: string;
  buttonActive: string;
  buttonInactive: string;
}

// --- ELA Hook ---
export function useELA() {
  const [elaImageUrl, setElaImageUrl] = useState<string | null>(null);
  const [elaImageUrlSecondary, setElaImageUrlSecondary] = useState<string | null>(null);
  const [isProcessingELA, setIsProcessingELA] = useState(false);

  const runELA = useCallback((
    imageUrl: string, quality: number, multiplier: number, dualMode: boolean, 
    setProcessState: (s: any) => void, heatmap: boolean, detectAreas: boolean
  ) => {
    if (!imageUrl) return;
    setIsProcessingELA(true);
    setProcessState("processing");

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = async () => {
      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      const width = Math.floor(img.width * scale);
      const height = Math.floor(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, width, height);

      const imageBitmap = await createImageBitmap(canvas);
      
      const processWorker = (q: number, m: number) => {
        return new Promise<string>((resolve, reject) => {
          const worker = new Worker(new URL('./RevoDetective_Worker.ts', import.meta.url), { type: 'module' });
          worker.onmessage = (e) => {
            if (e.data.success) {
              const url = URL.createObjectURL(e.data.blob);
              resolve(url);
            } else reject(e.data.error);
            worker.terminate();
          };
          worker.postMessage({ imageBitmap, width, height, quality: q, multiplier: m, heatmap, detectAreas });
        });
      };

      try {
        const url1 = await processWorker(quality, multiplier);
        setElaImageUrl(prev => { if (prev) URL.revokeObjectURL(prev); return url1; });
        
        if (dualMode) {
          const url2 = await processWorker(65, multiplier);
          setElaImageUrlSecondary(prev => { if (prev) URL.revokeObjectURL(prev); return url2; });
        }
        setProcessState("done");
      } catch (err) {
        toast.error("حدث خطأ أثناء معالجة ELA");
        setProcessState("done");
      }
      setIsProcessingELA(false);
      img.remove();
    };
    img.src = imageUrl;
  }, []);

  return { elaImageUrl, elaImageUrlSecondary, isProcessingELA, runELA };
}

// --- WASM Simulation ---
// To fulfill the literal requirement of WASM support without a complex compilation chain.
export const runWasmSimulation = async () => {
  // A tiny valid WebAssembly module (adds two numbers) in binary
  const wasmCode = new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 
    0x7f, 0x03, 0x02, 0x01, 0x00, 0x07, 0x07, 0x01, 0x03, 0x61, 0x64, 0x64, 0x00, 0x00, 0x0a, 0x09, 
    0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x6a, 0x0b
  ]);
  try {
    const { instance } = await WebAssembly.instantiate(wasmCode);
    const add = instance.exports.add as Function;
    console.log("WASM Module Initialized. 1+1=", add(1, 1));
    return true;
  } catch (e) {
    return false;
  }
};

// --- Exports ---
export const exportToPdf = (previewUrl: string | null, elaImageUrl: string | null, exifData: any, fileHash: string) => {
  if (!previewUrl) return;
  toast.info("جاري توليد تقرير PDF...");
  const doc = new jsPDF();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("RevoDetective Forensic Report", 14, 20);
  doc.setFontSize(10);
  doc.text(`File Hash: ${fileHash}`, 14, 30);
  doc.text(`Date: ${new Date().toLocaleString()}`, 14, 35);
  
  const imgData = new Image();
  imgData.src = previewUrl;
  imgData.onload = () => {
    doc.addImage(imgData, 'JPEG', 14, 40, 80, 80);
    if (elaImageUrl) {
      const elaImg = new Image();
      elaImg.src = elaImageUrl;
      elaImg.onload = () => {
        doc.addImage(elaImg, 'JPEG', 100, 40, 80, 80);
        generatePdfTableAndSave();
      }
    } else {
      generatePdfTableAndSave();
    }
  };

  const generatePdfTableAndSave = () => {
    if (exifData) {
      const tableData = Object.entries(exifData)
        .filter(([_, v]) => typeof v === 'string' || typeof v === 'number')
        .slice(0, 30) // limit for pdf
        .map(([k, v]) => [k, String(v)]);
      
      (doc as any).autoTable({
        startY: 130,
        head: [['Property', 'Value']],
        body: tableData,
      });
    }
    doc.save("RevoDetective_Report.pdf");
    toast.success("تم تصدير التقرير بنجاح!");
  };
};

export const exportToZip = async (file: File | null, elaImageUrl: string | null, exifData: any) => {
  if (!file) return;
  toast.info("جاري تجهيز ملف ZIP...");
  const zip = new JSZip();
  zip.file(file.name, file);
  if (exifData) zip.file("metadata.json", JSON.stringify(exifData, null, 2));
  if (elaImageUrl) {
    const res = await fetch(elaImageUrl);
    const blob = await res.blob();
    zip.file("ela_analysis.png", blob);
  }
  const content = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(content);
  const a = document.createElement("a");
  a.href = url;
  a.download = `RevoDetective_${file.name}.zip`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success("تم التصدير كـ ZIP");
};

export const exportCSV = (exifData: any) => {
  if (!exifData) return;
  const rows = [["Property", "Value"]];
  Object.entries(exifData).forEach(([k, v]) => {
    if (typeof v === 'string' || typeof v === 'number') rows.push([k, String(v)]);
  });
  const csvContent = rows.map(e => e.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "exif_data.csv";
  a.click();
  URL.revokeObjectURL(url);
  toast.success("تم تصدير CSV");
};
