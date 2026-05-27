import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { BentoCard } from "../dashboard/BentoCard";
import { getTranslator } from "../utils/translator";

export const MobileCategoryContent = React.memo(({ activeCategory, displayedTools, toolOrders, isLight, favorites, onOpenTool, toggleFavorite, handleDrag, language, handleContextMenu }: any) => {
  const tr = getTranslator(language);
  
  if (activeCategory === 'favorites' && displayedTools.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="col-span-full flex flex-col items-center justify-center py-16 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1, type: 'spring' }}>
          <Star size={56} className="mb-5 text-yellow-500/30" strokeWidth={1.5} />
        </motion.div>
        <h3 className={`text-xl font-black mb-2 ${isLight ? 'text-gray-800' : 'text-white'}`}>{tr('المفضلة فارغة', 'Favorites Empty', 'Favoritos Vacíos')}</h3>
        <p className={`max-w-xs text-xs mb-6 ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>{tr('انقر على النجمة في أي أداة لإضافتها هنا.', 'Click star on any tool to add here.', 'Haga clic en la estrella para añadir aquí.')}</p>
        <motion.button onClick={() => document.querySelector('[data-nav-category="Day-tools"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))} whileTap={{ scale: 0.95 }} className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${isLight ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'}`}>
          {tr('تصفح الأدوات', 'Browse Tools', 'Explorar Herramientas')}
        </motion.button>
      </motion.div>
    );
  }

  return (
    <>
      {displayedTools.map((t: any) => {
        const translatedTool = {
          ...t,
          title: t.titleEn ? tr(t.title, t.titleEn, t.titleEs || t.titleEn) : t.title,
          desc: t.descEn ? tr(t.desc, t.descEn, t.descEs || t.descEn) : t.desc,
        };
        return (
          <div key={t.id} style={{ order: toolOrders[t.id], display: 'flex' }} className="w-full h-full relative">
            <a
              href={`/?tool=${t.id}&mode=mini`}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full h-full outline-none"
              onContextMenu={(e) => {
                if (handleContextMenu) {
                  e.preventDefault();
                  handleContextMenu(e, translatedTool);
                }
              }}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                }
              }}
            >
              <BentoCard t={translatedTool} orderIndex={toolOrders[t.id]} onClickTool={onOpenTool} isFavorite={favorites.includes(t.id)} onToggleFav={toggleFavorite} isLight={isLight} onDragCard={handleDrag} language={language} />
            </a>
          </div>
        );
      })}
    </>
  );
});
