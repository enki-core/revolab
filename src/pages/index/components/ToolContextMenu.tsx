import React, { useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Star, Share2, Palette, Trash2, Download, MonitorUp } from "lucide-react";

export function ToolContextMenu({ contextMenu, setContextMenu, isLight, isFavorite, handleToggleFav, handleClick, handleShare, setShowDeleteConfirm, setIsConfirmedDelete, tr }: any) {
  // توليد الرابط بشكل مسبق لضمان السرعة الصاروخية ومنع حظر المتصفح
  const downloadUrl = useMemo(() => {
    if (!contextMenu?.tool) return '';
    const tool = contextMenu.tool;
    const htmlContent = `<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="utf-8">\n  <title>${tool.title}</title>\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <style>body{margin:0;padding:0;background:${isLight ? '#f3f4f6' : '#050507'};color:${isLight ? '#111' : '#fff'};display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;}</style>\n  <meta http-equiv="refresh" content="0; url=${window.location.origin}/?tool=${tool.id}&mode=mini">\n</head>\n<body>\n  <h2 style="margin-bottom: 10px;">جاري فتح أداة ${tool.title}...</h2>\n  <p style="opacity: 0.5;">سيتم التوجيه تلقائياً</p>\n  <script>window.location.href = "${window.location.origin}/?tool=${tool.id}&mode=mini";</script>\n</body>\n</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    return URL.createObjectURL(blob);
  }, [contextMenu?.tool, isLight]);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  if (!contextMenu || !contextMenu.tool) return null;

  const handleActionClick = (e: React.MouseEvent, action?: () => void) => {
    e.stopPropagation();
    if (navigator.vibrate) navigator.vibrate(15);
    if (action) action();
    // تأخير الإغلاق لـ 100 ملي ثانية للسماح لحدث المتصفح الأصلي بالمرور بنجاح
    setTimeout(() => setContextMenu(null), 100);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      transition={{ duration: 0.08 }}
      style={{ position: 'fixed', top: contextMenu.y, left: contextMenu.x, zIndex: 99999 }}
      onClick={(e) => e.stopPropagation()} 
      className={`min-w-[180px] p-1.5 rounded-[calc(var(--global-radius)*0.5)] border shadow-2xl backdrop-blur-2xl ${isLight ? 'bg-white/80 border-gray-200 text-gray-800 shadow-[0_20px_40px_rgba(0,0,0,0.1)]' : 'bg-[#16161a]/80 border-white/10 text-gray-200 shadow-[0_20px_40px_rgba(0,0,0,0.8)]'} flex flex-col gap-1`}
      dir="rtl"
    >
      <button onClick={(e) => handleActionClick(e, handleClick)} className={`flex items-center gap-2.5 w-full text-right px-3 py-2.5 rounded-lg text-[13px] font-bold transition-colors active:scale-95 outline-none ${isLight ? 'hover:bg-black/5' : 'hover:bg-white/10'}`}><ExternalLink size={16} /> {tr('فتح الأداة', 'Open Tool', 'Abrir Herramienta')}</button>
      
      {/* استخدام عناصر <a> أصلية لحل مشاكل الحظر والنقرتين نهائياً */}
      <a 
        href={`/?tool=${contextMenu.tool.id}&mode=mini`}
        onClick={(e) => {
          e.preventDefault();
          handleActionClick(e, () => window.open(`/?tool=${contextMenu.tool.id}&mode=mini`, contextMenu.tool.id, "width=450,height=800,popup=yes,menubar=no,toolbar=no,location=no,status=no"));
        }}
        className={`flex items-center gap-2.5 w-full text-right px-3 py-2.5 rounded-lg text-[13px] font-bold transition-colors active:scale-95 outline-none ${isLight ? 'hover:bg-indigo-500/10 text-indigo-600' : 'hover:bg-indigo-500/20 text-indigo-400'}`}
      >
        <MonitorUp size={16} /> {tr('فتح كنافذة مستقلة', 'Open Standalone', 'Abrir Independiente')}
      </a>

      <a 
        href={downloadUrl} 
        download={`${contextMenu.tool.title}.html`}
        onClick={(e) => handleActionClick(e)}
        className={`flex items-center gap-2.5 w-full text-right px-3 py-2.5 rounded-lg text-[13px] font-bold transition-colors active:scale-95 outline-none ${isLight ? 'hover:bg-emerald-500/10 text-emerald-600' : 'hover:bg-emerald-500/20 text-emerald-400'}`}
      >
        <Download size={16} /> {tr('تنزيل الأداة', 'Download Tool', 'Descargar Herramienta')}
      </a>
      
      {handleToggleFav && <button onClick={(e) => handleActionClick(e, () => handleToggleFav(e))} className={`flex items-center gap-2.5 w-full text-right px-3 py-2.5 rounded-lg text-[13px] font-bold transition-colors active:scale-95 outline-none ${isLight ? 'hover:bg-black/5' : 'hover:bg-white/10'}`}><Star size={16} className={isFavorite ? "text-yellow-500 fill-yellow-500" : ""} /> {isFavorite ? tr("إزالة من المفضلة", "Remove Favorite", "Quitar Favorito") : tr("إضافة للمفضلة", "Add Favorite", "Añadir Favorito")}</button>}
      <button onClick={(e) => handleActionClick(e, handleShare)} className={`flex items-center gap-2.5 w-full text-right px-3 py-2.5 rounded-lg text-[13px] font-bold transition-colors active:scale-95 outline-none ${isLight ? 'hover:bg-black/5' : 'hover:bg-white/10'}`}><Share2 size={16} /> {tr('مشاركة', 'Share', 'Compartir')}</button>
      <div className={`h-px w-full my-0.5 ${isLight ? 'bg-black/5' : 'bg-white/5'}`} />
      <button onClick={(e) => handleActionClick(e)} className={`flex items-center gap-2.5 w-full text-right px-3 py-2.5 rounded-lg text-[13px] font-bold transition-colors active:scale-95 outline-none ${isLight ? 'hover:bg-black/5 text-gray-400' : 'hover:bg-white/10 text-gray-500'}`}><Palette size={16} /> {tr('تخصيص اللون', 'Change Color', 'Personalizar Color')} <span className="mr-auto text-[9px] font-black uppercase opacity-50">{tr('قريباً', 'SOON', 'PRONTO')}</span></button>
      <button onClick={(e) => handleActionClick(e, () => { setIsConfirmedDelete(false); setShowDeleteConfirm(true); })} className={`flex items-center gap-2.5 w-full text-right px-3 py-2.5 rounded-lg text-[13px] font-bold transition-colors active:scale-95 outline-none ${isLight ? 'hover:bg-red-500/10 text-red-600' : 'hover:bg-red-500/20 text-red-400'}`}><Trash2 size={16} /> {tr('حذف الذاكرة', 'Clear Data', 'Borrar Datos')}</button>
    </motion.div>
  );
}
