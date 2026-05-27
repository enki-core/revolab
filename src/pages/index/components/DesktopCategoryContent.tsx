import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { BentoCard } from "../dashboard/BentoCard";
import { getTranslator } from "../utils/translator";

const ANIMATION_ITEM: any = { 
  center: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 600, damping: 35 } }, 
  enter: { opacity: 0, y: 20, scale: 0.95 }, 
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.1 } }
};

export const DesktopCategoryContent = ({ activeCategory, displayedTools, isLight, favs, handleOpenTool, toggleFavorite, handleDrag, language, handleContextMenu }: any) => {
  const tr = getTranslator(language);

  if (activeCategory === 'favorites' && displayedTools.length === 0) {
    return (
      <motion.div variants={ANIMATION_ITEM} className="col-span-full flex flex-col items-center justify-center py-24 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 20 }}>
          <Star size={64} className="mb-6 text-yellow-500/40" strokeWidth={1.5} />
        </motion.div>
        <h3 className={`text-2xl font-black mb-2 ${isLight ? 'text-gray-800' : 'text-white'}`}>{tr('قائمة المفضلة فارغة', 'Favorites List is Empty', 'Lista de Favoritos Vacía')}</h3>
        <p className={`max-w-xs text-sm mb-8 ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>{tr('انقر على أيقونة النجمة في أي أداة لإضافتها هنا والوصول إليها بسرعة.', 'Click the star icon in any tool to add it here.', 'Haga clic en la estrella en cualquier herramienta para añadirla aquí.')}</p>
        <motion.button onClick={() => document.querySelector('[data-nav-category="Day-tools"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`px-8 py-3.5 rounded-xl font-bold transition-all ${isLight ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'}`}>
          {tr('تصفح الأدوات', 'Browse Tools', 'Explorar Herramientas')}
        </motion.button>
      </motion.div>
    );
  }

  return displayedTools.map((tool: any, index: number) => {
    const translatedTool = {
      ...tool,
      title: tool.titleEn ? tr(tool.title, tool.titleEn, tool.titleEs || tool.titleEn) : tool.title,
      desc: tool.descEn ? tr(tool.desc, tool.descEn, tool.descEs || tool.descEn) : tool.desc,
    };
    return (
      <motion.div key={tool.id} variants={ANIMATION_ITEM} className="w-full h-52 relative" style={{ order: index, willChange: 'transform, opacity' }}>
        <a
          href={`/?tool=${tool.id}&mode=mini`}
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
            if ((e.target as HTMLElement).closest('button')) return; // تجاهل أزرار المفضلة
            if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
              e.preventDefault(); // إيقاف إعادة التحميل للضغطة العادية اليسرى
            }
          }}
          onDragStart={(e) => e.preventDefault()}
        >
          <BentoCard t={translatedTool} onClickTool={handleOpenTool} isLight={isLight} isFavorite={favs.includes(tool.id)} onToggleFav={(id, e) => toggleFavorite?.(id, e)} onDragCard={(e, info, id, isDragEnd) => handleDrag(e, info, id, isDragEnd)} language={language} />
        </a>
      </motion.div>
    );
  });
};
