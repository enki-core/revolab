import { useState, useRef, useMemo } from "react";
import { ChevronDown, Check } from "lucide-react";
import { IMAGE_FORMATS, type ImageFormat } from "./formats";
import { Popover, PopoverTrigger, PopoverContent, Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/pages/index/components/ui";

interface FormatSelectorProps {
  selectedFormat: any;
  onFormatSelect: (format: ImageFormat) => void;
  sourceExtension?: string;
}

export default function FormatSelector({ selectedFormat, onFormatSelect, sourceExtension }: FormatSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredFormats = useMemo(() => {
    const query = search.toLowerCase().trim();
    return IMAGE_FORMATS.filter(f => 
      f.extension !== sourceExtension && 
      (f.extension.includes(query) || f.label.toLowerCase().includes(query))
    );
  }, [search, sourceExtension]);

  // تأكد من استخراج الامتداد سواء كان المرر نصاً أو كائناً
  const currentExt = typeof selectedFormat === 'string' ? selectedFormat : selectedFormat?.extension;
  const selectedFormatData = IMAGE_FORMATS.find(f => f.extension === currentExt);

  // تجميع الصيغ حسب الفئة لتسهيل الاختيار
  const groupedFormats = useMemo(() => {
    const groups: Record<string, ImageFormat[]> = {};
    filteredFormats.forEach(format => {
      if (!groups[format.category]) groups[format.category] = [];
      groups[format.category].push(format);
    });
    return groups;
  }, [filteredFormats]);

  const categoryLabels: Record<string, string> = {
    raster: "صور عادية (موصى بها)",
    web: "صور للمواقع (سريعة التحميل)",
    vector: "شعارات وتصاميم للطباعة",
    pro: "صيغ احترافية (للمصورين)"
  };

  return (
    <div ref={dropdownRef} className="relative w-full" dir="rtl">
      <label className="block text-xs font-medium text-gray-500 dark:text-[#8888A0] mb-2 uppercase text-right">تحويل إلى</label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          role="combobox"
          aria-expanded={isOpen}
          className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl border border-gray-200 dark:border-[#2A2A3A] bg-white dark:bg-[#13131A] text-gray-900 dark:text-white shadow-sm dark:shadow-none"
        >
          <span className="text-sm">{selectedFormatData ? `.${selectedFormatData.extension}` : "اختر الصيغة"}</span>
          <ChevronDown className={`ml-2 h-4 w-4 shrink-0 opacity-50 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </PopoverTrigger>
        <PopoverContent className="z-[10000] w-[var(--radix-popover-trigger-width)] p-0 border-gray-200 dark:border-[#2A2A3A] bg-white dark:bg-[#13131A] shadow-lg dark:shadow-none">
          <Command className="bg-white dark:bg-[#13131A] rounded-xl overflow-hidden">
            <CommandInput placeholder="بحث..." value={search} onValueChange={setSearch} />
            <CommandList className="max-h-72 overflow-y-auto custom-scrollbar">
              <CommandEmpty className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">لا توجد صيغ مطابقة.</CommandEmpty>
              {Object.entries(groupedFormats).map(([category, formats]) => (
                <CommandGroup key={category} heading={categoryLabels[category] || category} className="[&_[cmdk-group-heading]]:text-[#6C63FF] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:mb-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider border-b border-gray-100 dark:border-white/5 last:border-0 pb-2 mb-2">
                  {formats.map((format) => (
                    <CommandItem
                      key={format.extension}
                      value={format.extension}
                      onSelect={() => { onFormatSelect(format); setIsOpen(false); }}
                      className="w-full flex items-center justify-between px-3 py-3 mb-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-[#1A1A25] aria-selected:bg-gray-50 dark:aria-selected:bg-[#1A1A25] cursor-pointer transition-all border border-transparent aria-selected:border-[#6C63FF]/20 group text-gray-900 dark:text-white"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-50 dark:bg-[#0A0A0F] border border-gray-200 dark:border-[#2A2A3A] group-hover:border-[#6C63FF]/50 transition-colors text-xs font-black text-gray-700 dark:text-gray-300 uppercase tracking-widest">
                          {format.extension.substring(0, 3)}
                        </div>
                        <div className="flex flex-col text-right">
                          <span className="text-sm font-bold text-gray-900 dark:text-gray-200 group-hover:text-black dark:group-hover:text-white transition-colors">{format.label}</span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-widest opacity-80">{format.mime.split('/')[1] || format.category}</span>
                        </div>
                      </div>
                      {currentExt === format.extension && (
                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-[#6C63FF]/20">
                          <Check className="w-3.5 h-3.5 text-[#6C63FF]" />
                        </div>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
