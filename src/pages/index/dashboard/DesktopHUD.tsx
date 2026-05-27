import React from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { MagneticButton } from "../components/MagneticButton";

interface Category {
  id: string;
  label: string;
}

export function DesktopHUD({
  categories,
  activeCategory,
  onCategoryChange,
  isLight,
  onOpenSearch,
  language = 'ar'
}: {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (id: string) => void;
  isLight?: boolean;
  onOpenSearch?: () => void;
  language?: string;
}) {
  const tr = (ar: string, en: string, es: string) => language === 'en' ? en : language === 'es' ? es : ar;
  return (
    <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] hidden md:flex items-center gap-2 p-2 ${isLight ? 'bg-white/98 border-gray-200 shadow-xl' : 'bg-[#0A0A0F]/98 border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)]'} rounded-[var(--global-radius)]`}>
      
      {/* زر البحث الثابت */}
      <MagneticButton onClick={(e: any) => { e.stopPropagation(); onOpenSearch?.(); }} className={`relative px-5 py-3.5 rounded-[calc(var(--global-radius)*0.75)] text-[13px] font-bold uppercase tracking-widest transition-all duration-300 overflow-hidden outline-none ${isLight ? 'text-gray-700 hover:text-indigo-600 hover:bg-indigo-50' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}>
        <span className="relative z-10 flex items-center gap-2"><Search size={18} strokeWidth={2} /> {tr('بحث سريع', 'QUICK SEARCH', 'BUSCAR')}</span>
      </MagneticButton>
      <div className={`w-px h-6 mx-1 ${isLight ? 'bg-gray-300' : 'bg-white/10'}`} />

      {categories.map((cat) => (
        <MagneticButton 
          key={cat.id} 
          data-nav-category={cat.id}
          onClick={() => onCategoryChange(cat.id)} 
          className={`relative px-6 py-3.5 rounded-[calc(var(--global-radius)*0.75)] text-[13px] font-bold uppercase tracking-widest transition-all duration-300 overflow-hidden outline-none ${ activeCategory === cat.id ? (isLight ? 'text-indigo-700' : 'text-white') : (isLight ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100' : 'text-gray-400 hover:text-white hover:bg-white/5') }`}
        >
          {activeCategory === cat.id && <motion.div layoutId="hud-active-bg" className="absolute inset-0 bg-[#6C63FF]/20 border border-[#6C63FF]/50 rounded-[calc(var(--global-radius)*0.75)] z-0 shadow-[inset_0_0_20px_rgba(108,99,255,0.2)]" transition={{ type: "spring", stiffness: 350, damping: 18, mass: 0.8 }} />}
          <span className="relative z-10 flex items-center gap-2">{cat.label}</span>
        </MagneticButton>
      ))}
    </div>
  );
}
