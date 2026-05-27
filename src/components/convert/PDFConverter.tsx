import React, { useState } from 'react';
import { FileText, Image as ImageIcon, Download, Trash2, Plus } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function PDFConverter() {
  const [files, setFiles] = useState<File[]>([]);
  const [isConverting, setIsConverting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles([...files, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const convertToPDF = async () => {
    if (files.length === 0) return;
    setIsConverting(true);

    const pdf = new jsPDF();
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const imageData = await readFileAsDataURL(file);
      
      const img = new Image();
      img.src = imageData;
      
      await new Promise((resolve) => {
        img.onload = () => {
          const imgWidth = pdf.internal.pageSize.getWidth();
          const imgHeight = (img.height * imgWidth) / img.width;
          
          if (i > 0) pdf.addPage();
          pdf.addImage(imageData, 'JPEG', 0, 0, imgWidth, imgHeight);
          resolve(null);
        };
      });
    }

    pdf.save(`REVO_LAB_${Date.now()}.pdf`);
    setIsConverting(false);
  };

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {files.length === 0 ? (
        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-[#6C63FF]/20 rounded-2xl bg-[#6C63FF]/5 hover:bg-[#6C63FF]/10 cursor-pointer transition-all">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <FileText className="w-10 h-10 text-[#6C63FF] mb-3 opacity-60" />
            <p className="text-sm text-gray-400">اسحب الصور هنا أو اضغط للاختيار</p>
            <p className="text-[10px] text-[#55556A] mt-2 uppercase">Images to PDF</p>
          </div>
          <input type="file" className="hidden" multiple accept="image/*" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="space-y-4">
          <div className="max-h-40 overflow-y-auto space-y-2 custom-scrollbar">
            {files.map((file, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-[#1A1A25] border border-white/5">
                <button onClick={() => removeFile(idx)} className="text-red-400 hover:text-red-300 transition-colors">
                  <Trash2 size={16} />
                </button>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 truncate max-w-[150px]">{file.name}</span>
                  <ImageIcon size={16} className="text-[#6C63FF]" />
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={convertToPDF}
              disabled={isConverting}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#6C63FF] text-white font-bold hover:bg-[#5a52e0] transition-all disabled:opacity-50 shadow-lg shadow-[#6C63FF]/20"
            >
              {isConverting ? "جاري التحويل..." : "تحويل إلى PDF"}
              <Download size={18} />
            </button>
            <label className="p-3 rounded-xl bg-[#1A1A25] border border-[#2A2A3A] cursor-pointer hover:bg-[#2A2A3A] transition-colors">
              <Plus size={20} className="text-[#6C63FF]" />
              <input type="file" className="hidden" multiple accept="image/*" onChange={handleFileChange} />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
