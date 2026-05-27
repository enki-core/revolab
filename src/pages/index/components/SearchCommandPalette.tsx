import React from "react";
import { CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "./ui";
import { getTranslator } from "../utils/translator";

export function SearchCommandPalette({ searchOpen, setSearchOpen, appSettings, allTools, handleOpenTool }: any) {
  const currentLang = appSettings?.language || 'ar';
  const tr = getTranslator(currentLang);
  return (
    <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
      <div dir="rtl" className={`w-full h-full flex flex-col overflow-hidden pointer-events-auto rounded-2xl shadow-2xl ${appSettings?.theme === 'light' ? 'bg-white text-gray-900 border border-gray-200' : 'bg-[#121218] text-white border border-white/10'}`}>
        <div className={`flex items-center border-b ${appSettings?.theme === 'light' ? 'border-gray-100' : 'border-white/5'} px-3 pointer-events-auto`}>
          <CommandInput autoFocus placeholder={tr('ابحث عن أداة للوصول السريع...', 'Search for a tool for quick access...', 'Buscar herramienta rápida...')} className={`flex-1 w-full font-bold border-none focus:ring-0 outline-none bg-transparent py-4 text-base placeholder:text-gray-500 pointer-events-auto ${appSettings?.theme === 'light' ? 'text-gray-900' : 'text-white'}`} style={{ cursor: 'text' }} />
        </div>
        <CommandList className="custom-scrollbar max-h-[50vh] overflow-y-auto p-2 pointer-events-auto">
          <CommandEmpty className="py-10 text-center text-sm font-bold text-gray-500">{tr('لا توجد أدوات مطابقة لعملية البحث.', 'No matching tools found.', 'No se encontraron herramientas.')}</CommandEmpty>
          <CommandGroup heading={tr("جميع الأدوات", "All Tools", "Todas las herramientas")}>
            {allTools.filter((t: any) => t.id !== 'AboutUsContent').map((t: any) => {
              const translatedTitle = t.titleEn ? tr(t.title, t.titleEn, t.titleEs || t.titleEn) : t.title;
              const translatedDesc = t.descEn ? tr(t.desc, t.descEn, t.descEs || t.descEn) : t.desc || '';
              return (
                <CommandItem
                  key={t.id}
                  value={`${translatedTitle} ${t.id} ${translatedDesc}`}
                  onSelect={() => { handleOpenTool({ ...t, title: translatedTitle, desc: translatedDesc }); setSearchOpen(false); }}
                  className={`flex items-center gap-3 py-3 px-4 outline-none transition-colors my-1 rounded-xl cursor-pointer ${appSettings?.theme === 'light' ? 'text-gray-900 hover:bg-gray-100 aria-selected:bg-gray-100 data-[selected=true]:bg-gray-100' : 'text-white hover:bg-white/10 aria-selected:bg-white aria-selected:text-black data-[selected=true]:bg-white data-[selected=true]:text-black'}`}
                >
                  <div className="p-2 rounded-lg border shadow-sm flex items-center justify-center shrink-0" style={{ color: t.color, borderColor: `${t.color}30`, backgroundColor: `${t.color}10` }}>
                    {React.cloneElement(t.icon, { size: 18, strokeWidth: 1.5 })}
                  </div>
                  <div className="font-bold text-[14px] leading-tight line-clamp-2 mt-1 flex-1 break-words">{translatedTitle}</div>
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      </div>
    </CommandDialog>
  );
}
