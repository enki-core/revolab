import React, { useState, useEffect } from 'react';
import { Upload, X, MapPin, Compass, Navigation, AlertCircle, Camera, Aperture, Clock, Zap, AlertTriangle, Layers, Download, FileText, Share2, Mail, Copy, Printer, Check, Link } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { IExifData, ThemeType } from './RevoDetective_Logic';

// --- DROPZONE AREA (Batch Processing Support) ---
export const DropzoneArea: React.FC<{ fileInputRef: any, handleFileChange: (e: any) => void, appTheme: string, currentTheme: ThemeType }> = ({ fileInputRef, handleFileChange, appTheme, currentTheme }) => (
  <div className={`p-8 md:p-12 text-center rounded-3xl border-2 border-dashed transition-all cursor-pointer backdrop-blur-md group ${appTheme === 'cyber' ? 'bg-[#050508] border-emerald-500/30 hover:border-emerald-500 hover:bg-emerald-500/5' : 'bg-white/80 border-blue-300 hover:border-blue-500 hover:bg-blue-50'}`} onClick={() => fileInputRef.current?.click()}>
    <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 shadow-xl transition-transform group-hover:scale-110 ${appTheme === 'cyber' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-blue-100 text-blue-600'}`}>
      <Upload size={32} />
    </div>
    <h3 className={`text-2xl font-black mb-3 tracking-tight ${appTheme === 'cyber' ? 'text-white' : 'text-slate-800'}`}>اسحب وأفلت الصور هنا</h3>
    <p className={`text-sm mb-6 ${currentTheme.textMuted}`}>أو اضغط لاختيار ملفات من جهازك (يدعم الرفع المجمع Batch Processing)</p>
    <button className={`px-8 py-3 rounded-xl text-sm font-bold shadow-lg transition-all ${appTheme === 'cyber' ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20'}`}>
      تصفح الملفات
    </button>
    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/jpeg,image/png,image/webp,image/heic" multiple />
  </div>
);

// --- CAMERA STATS ---
export const CameraStats: React.FC<{ exifData: IExifData, appTheme: string, currentTheme: ThemeType }> = ({ exifData, appTheme, currentTheme }) => {
  if (!exifData) return null;
  const isAIGenerated = JSON.stringify(exifData).toLowerCase().match(/midjourney|dall-e|stable diffusion|ai generated|adobe inc/i);
  const stats = [
    { label: 'Aperture', value: exifData.FNumber ? `f/${exifData.FNumber}` : 'مجهول', icon: <Aperture size={16} /> },
    { label: 'Shutter', value: exifData.ExposureTime ? `1/${Math.round(1 / exifData.ExposureTime)}s` : 'مجهول', icon: <Clock size={16} /> },
    { label: 'ISO', value: exifData.ISO || 'مجهول', icon: <Zap size={16} /> },
    { label: 'Lens', value: exifData.LensModel || 'مجهول', icon: <Camera size={16} /> },
    { label: 'Color', value: exifData.ColorSpace === 1 ? 'sRGB' : 'Uncalibrated', icon: <Layers size={16} /> },
  ];
  return (
    <div className="space-y-4">
      {isAIGenerated && (
        <div className="flex items-center gap-3 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-500 animate-pulse">
          <AlertTriangle size={24} />
          <div>
             <h4 className="font-bold text-sm">تحذير جنائي: صورة مولدة بالذكاء الاصطناعي (AI)</h4>
             <p className="text-[10px] opacity-80">تم رصد بصمة رقمية لمحرك ذكاء اصطناعي.</p>
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {stats.map((stat, idx) => (
          <div key={idx} className={`p-3 rounded-xl border flex items-center gap-3 ${appTheme === 'cyber' ? 'bg-[#0D0D15] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <div className={`p-2 rounded-lg ${appTheme === 'cyber' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-100 text-blue-600'}`}>{stat.icon}</div>
            <div>
              <p className={`text-[9px] uppercase font-bold ${currentTheme.textMuted}`}>{stat.label}</p>
              <p className={`text-xs font-black truncate max-w-[100px] ${currentTheme.text}`}>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- MAP TAB ---
export const MapTab: React.FC<{ exifData: IExifData, appTheme: string, currentTheme: ThemeType }> = ({ exifData, appTheme, currentTheme }) => {
  const [geoAddress, setGeoAddress] = useState<string | null>(null);
  const lat = exifData?.latitude; const lon = exifData?.longitude;
  const hasLoc = lat !== undefined && lon !== undefined;

  useEffect(() => {
    if (hasLoc) fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`).then(r=>r.json()).then(d=>setGeoAddress(d.display_name)).catch(()=>{});
  }, [lat, lon, hasLoc]);

  if (!hasLoc) return <div className={`p-8 rounded-2xl border text-center ${currentTheme.border} ${appTheme === 'cyber' ? 'bg-[#0D0D15]' : 'bg-slate-50'}`}><MapPin size={48} className={`mx-auto mb-4 opacity-20 ${currentTheme.text}`} /><h3 className={`text-lg font-bold mb-2 ${currentTheme.text}`}>لا توجد بيانات موقع</h3></div>;

  return (
    <div className="space-y-4">
      {geoAddress && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 ${currentTheme.border} ${appTheme === 'cyber' ? 'bg-[#0D0D15]' : 'bg-slate-50'}`}>
           <MapPin size={24} className="text-emerald-500" />
           <div><p className={`text-[9px] uppercase font-bold ${currentTheme.textMuted}`}>Reverse Geocoding</p><p className={`text-sm font-bold ${currentTheme.text}`}>{geoAddress}</p></div>
        </div>
      )}
      <div className={`rounded-xl overflow-hidden border ${currentTheme.border} h-64 relative z-0`}>
        <MapContainer center={[lat, lon]} zoom={15} style={{ height: '100%', width: '100%', zIndex: 0 }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
          <Marker position={[lat, lon]}><Popup>موقع الالتقاط</Popup></Marker>
        </MapContainer>
      </div>
    </div>
  );
};

// --- FORENSICS TAB ---
export const ForensicsTab: React.FC<{ appTheme: string, currentTheme: ThemeType, hexPreview: string | null, thumbnailUrl: string | null, extractedStrings: string | null, lsbData: string | null, previewUrl: string | null, handleExtractStrings: () => void, handleLSB: () => void }> = ({ appTheme, currentTheme, hexPreview, thumbnailUrl, extractedStrings, lsbData, previewUrl, handleExtractStrings, handleLSB }) => (
  <div className="space-y-4">
    {thumbnailUrl && (
      <div className={`p-4 rounded-2xl border ${currentTheme.border} ${appTheme === 'cyber' ? 'bg-[#0D0D15]' : 'bg-slate-50'}`}>
         <h3 className={`text-sm font-black mb-1 ${currentTheme.text}`}>الصورة المصغرة (Thumbnail)</h3>
         <div className="flex justify-center bg-black/20 p-2 rounded-xl"><img src={thumbnailUrl} alt="EXIF Thumb" className="max-w-[200px] rounded-lg" /></div>
      </div>
    )}
    {hexPreview && (
      <div className={`p-4 rounded-2xl border ${currentTheme.border} ${appTheme === 'cyber' ? 'bg-[#0D0D15]' : 'bg-slate-50'}`}>
         <h3 className={`text-sm font-black mb-1 ${currentTheme.text}`}>عارض Hex</h3>
         <pre className="p-3 bg-black text-yellow-500 text-[10px] font-mono h-32 overflow-y-auto rounded-xl break-all">{hexPreview}</pre>
      </div>
    )}
  </div>
);

// --- EXPORT ACTION BAR ---
export const ExportActionBar: React.FC<any> = ({ appTheme, currentTheme, exportToPdf, exportToZip, exportCSV, t }) => (
  <div className={`p-4 rounded-2xl border backdrop-blur-md flex flex-wrap gap-3 ${currentTheme.border} ${appTheme === 'cyber' ? 'bg-black/50' : 'bg-white/80'}`}>
      <button onClick={exportToPdf} className={`flex-1 flex justify-center items-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${appTheme === 'cyber' ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}><FileText size={16} /> تقرير PDF</button>
      <button onClick={exportToZip} className={`flex-1 flex justify-center items-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${appTheme === 'cyber' ? 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}><Download size={16} /> حزمة ZIP</button>
      <button onClick={exportCSV} className={`flex-1 flex justify-center items-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${appTheme === 'cyber' ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}><FileText size={16} /> ملف CSV</button>
  </div>
);
