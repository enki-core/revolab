import React from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "./ui";
import { X } from "lucide-react";
import { SleekTooltip } from "./SleekTooltip";

export function MobileInfoDrawer({ infoTool, setInfoTool, isLight, tr }: any) {
  const translatedTitle = infoTool?.titleEn ? tr(infoTool.title, infoTool.titleEn, infoTool.titleEs || infoTool.titleEn) : infoTool?.title;
  const translatedDesc = infoTool?.descEn ? tr(infoTool.desc, infoTool.descEn, infoTool.descEs || infoTool.descEn) : infoTool?.desc;

  return (
    <Drawer open={!!infoTool} onOpenChange={(open) => !open && setInfoTool(null)}>
      <DrawerContent className={`${isLight ? 'bg-white border-gray-200 text-gray-900' : 'bg-[#16161A] border-white/10 text-white'} outline-none min-h-[45vh]`} dir="rtl">
        <SleekTooltip text={tr("إغلاق التفاصيل", "Close Details", "Cerrar Detalles")} isLight={isLight} className="absolute top-6 left-6 z-10">
          <button onClick={() => { if (navigator.vibrate) navigator.vibrate(10); setInfoTool(null); }} className="p-2 bg-white/5 hover:bg-white/10 rounded-[calc(var(--global-radius)*0.5)] text-gray-400 hover:text-white transition-all active:scale-90"><X size={20} /></button>
        </SleekTooltip>
        <div className="select-none pb-32 pt-2">
          <DrawerHeader className="text-right px-6 pt-4 pb-2 pointer-events-none">
            <div className="flex items-center gap-4 mb-4"><div style={{ color: infoTool?.color, textShadow: `0 0 15px ${infoTool?.color}90`, boxShadow: `0 0 30px ${infoTool?.color}25, inset 0 0 20px ${infoTool?.color}20` }} className={`rounded-[calc(var(--global-radius)*0.5)] ${isLight ? 'bg-black/5 border-black/10' : 'bg-white/5 border-white/10'} p-4 border flex items-center justify-center`}>{infoTool?.icon && React.cloneElement(infoTool.icon as React.ReactElement, { size: 48, strokeWidth: 1.25 })}</div><div><DrawerTitle className="text-xl font-black mb-1">{translatedTitle}</DrawerTitle><p className="text-[10px] uppercase tracking-widest text-indigo-400 font-mono">Revo Lab Widget</p></div></div>
            <DrawerDescription className={`${isLight ? 'text-gray-600' : 'text-gray-300'} text-sm leading-relaxed mb-4`}>{translatedDesc}</DrawerDescription>
          </DrawerHeader>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
