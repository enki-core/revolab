import React, { memo } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import { createPortal } from "react-dom";
import { useIsTouchDevice } from "@/pages/index/shared/hooks";
import { MasterResetModal } from "../components/MasterResetModal";
import { ToolContextMenu } from "../components/ToolContextMenu";
import { clearSystemMemory } from "../utils/system";

// مكون التلميح (Tooltip) الذي يتم استدعاؤه في MobileToolModal
export const SleekTooltip = memo(function SleekTooltip({ children, text }: { children: React.ReactNode, text?: string }) {
  if (!text) return <>{children}</>;
  return (
    <div className="group relative flex items-center justify-center">
      {children}
      <div className="absolute -top-10 scale-95 opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 bg-gray-900 dark:bg-gray-100 text-white dark:text-black text-[11px] px-2.5 py-1 rounded-md pointer-events-none whitespace-nowrap shadow-xl z-[9999]">
        {text}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900 dark:border-t-gray-100"></div>
      </div>
    </div>
  );
});

export const BentoCard = memo(function BentoCard({ 
  t, 
  onClickTool, 
  isFavorite, 
  onToggleFav, 
  isLight, 
  onDragCard,
  orderIndex,
  language
}: { 
  t: any, 
  onClickTool?: (t: any) => void, 
  isFavorite?: boolean, 
  onToggleFav?: (id: string, e: React.MouseEvent) => void, 
  isLight?: boolean, 
  onDragCard?: (e: any, info: any, id: string, isDragEnd: boolean) => void,
  orderIndex?: number,
  language?: string
}) {
  const isTouch = useIsTouchDevice();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const translateX = useTransform(x, [-0.5, 0.5], ["-50%", "50%"]);
  const translateY = useTransform(y, [-0.5, 0.5], ["-50%", "50%"]);
  const tr = (ar: string, en: string, es: string) => language === 'en' ? en : language === 'es' ? es : ar;
  
  // حالة قائمة السياق المخصصة (Right-Click Menu)
  const [contextMenu, setContextMenu] = React.useState<{x: number, y: number} | null>(null);
  
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [isConfirmedDelete, setIsConfirmedDelete] = React.useState(false);

  React.useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener("click", closeMenu);
    window.addEventListener("scroll", closeMenu); // إغلاق القائمة عند التمرير
    return () => {
      window.removeEventListener("click", closeMenu);
      window.removeEventListener("scroll", closeMenu);
    };
  }, []);

  const [isHovered, setIsHovered] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isElevated, setIsElevated] = React.useState(false); // ذاكرة مؤقتة لإبقاء البطاقة مرتفعة أثناء الطيران
  const dragHasHappened = React.useRef(false);
  const rafRef = React.useRef<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouch || isDragging) return; // منع التفاعلات المزعجة أثناء الإمساك بالبطاقة
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      x.set(mouseX / rect.width - 0.5);
      y.set(mouseY / rect.height - 0.5);
    });
  };

  // تثبيت الذاكرة الفولاذية لمنع إعادة رسم البطاقة وفقدان الماوس أثناء السحب
  const handleClick = React.useCallback((e?: React.MouseEvent | React.KeyboardEvent) => {
    if (dragHasHappened.current) {
      dragHasHappened.current = false;
      return; // إلغاء فتح الأداة إذا كان المستخدم يقوم بالسحب
    }
    if (navigator.vibrate) navigator.vibrate(15);
    if (onClickTool) onClickTool(t);
  }, [onClickTool, t]);

  const handleToggleFav = React.useCallback((e: React.MouseEvent) => {
    if (onToggleFav) onToggleFav(t.id, e);
  }, [onToggleFav, t.id]);

  const handleDragMove = React.useCallback((e: any, info: any) => {
    if (onDragCard) onDragCard(e, info, t.id, false);
  }, [onDragCard, t.id]);

  const handleDragEnd = React.useCallback((e: any, info: any) => {
    setIsDragging(false); 
    document.body.classList.remove('is-dragging'); 
    setTimeout(() => setIsElevated(false), 400); 
    if (onDragCard) onDragCard(e, info, t.id, true);
  }, [onDragCard, t.id]);

  const itemVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.8, filter: "blur(10px)" },
    show: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { type: "spring" as const, stiffness: 500, damping: 30, mass: 0.8, filter: { type: "tween", duration: 0.3 } } }
  };

  return (
    <>
      <motion.div
      variants={itemVariants}
      layout
      transition={{ layout: isDragging ? { type: "spring", stiffness: 3000, damping: 50, mass: 0.05 } : { type: "spring", stiffness: 500, damping: 35, mass: 0.8 } }}
      data-tool-id={t.id}
      onPointerDown={() => { dragHasHappened.current = false; }} // تصفير الذاكرة عند الضغط
      onDragStart={(e, info) => { dragHasHappened.current = true; setIsDragging(true); setIsElevated(true); document.body.classList.add('is-dragging'); }}
      onDrag={handleDragMove}
      onDragEnd={handleDragEnd}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => { if(!isTouch) setIsHovered(true); }}
      onMouseLeave={() => { setIsHovered(false); if(!isTouch) { x.set(0); y.set(0); } }}
      onClick={handleClick}
      tabIndex={0}
      role="button"
      aria-label={`فتح أداة ${t.title}`}
      onContextMenu={(e) => {
        e.preventDefault(); // منع قائمة المتصفح الافتراضية
        let x = e.clientX;
        let y = e.clientY;
        // حسابات ذكية لمنع خروج القائمة خارج حدود الشاشة
        if (x + 180 > window.innerWidth) x = window.innerWidth - 180;
        if (y + 160 > window.innerHeight) y = window.innerHeight - 160;
        setContextMenu({ x, y });
      }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick(); } }}
      className={`relative w-full block shrink-0 outline-none group ${!isTouch ? 'cursor-grab active:cursor-grabbing' : ''} ${isElevated ? '!z-[999999] is-dragging-card' : '!z-10'}`}
      style={{ order: orderIndex, aspectRatio: isTouch ? '1 / 1.15' : '1 / 1', willChange: isDragging || isHovered ? 'transform' : 'auto', transform: 'translateZ(0)' }}
      drag={!isTouch} dragConstraints={{ top: 0, right: 0, bottom: 0, left: 0 }} dragElastic={1} dragMomentum={false} dragTransition={{ bounceStiffness: 600, bounceDamping: 35 }}
    >
      <motion.div
        layoutId={`tool-card-${t.id}`}
        animate={{ scale: isDragging ? 1.05 : 1, rotate: isDragging ? -2 : 0 }}
        whileTap={{ scale: 0.95 }}
        whileHover={!isTouch && !isDragging ? { y: -5, scale: 1.02 } : undefined}
        transition={{ type: "spring", stiffness: 400, damping: 25, mass: 0.8 }}
        className={`absolute inset-0 flex flex-col items-center justify-between p-5 sm:p-6 outline-none w-full h-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-all duration-300 ${isLight ? 'focus-visible:ring-offset-[#f3f4f6]' : 'focus-visible:ring-offset-[#050507]'}`}
        style={{
          borderRadius: 'var(--global-radius)',
          backgroundColor: isLight ? 'rgba(255, 255, 255, 0.7)' : 'rgba(20, 20, 25, 0.7)',
          backdropFilter: 'blur(20px)',
          border: isLight ? '1px solid rgba(255, 255, 255, 0.6)' : '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: isDragging 
            ? `0 25px 50px -12px rgba(0,0,0,0.3), 0 0 45px ${t.color}40, inset 0 1px 1px rgba(255, 255, 255, 0.2)` 
            : isHovered && !isDragging
            ? `0 15px 35px -5px rgba(0,0,0,0.2), 0 0 35px ${t.color}50, inset 0 1px 1px rgba(255, 255, 255, ${isLight ? '0.9' : '0.2'})`
            : isLight ? `0 4px 15px rgba(0,0,0,0.03), inset 0 1px 1px rgba(255, 255, 255, 0.8)` : `0 4px 15px rgba(0,0,0,0.2), 0 0 20px ${t.color}10, inset 0 1px 1px rgba(255, 255, 255, 0.1)`,
          focusVisibleRingColor: t.color
        } as React.CSSProperties}
      >
        {/* تأثير الإضاءة المتتبعة للماوس */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[inherit] overflow-hidden" style={{ transform: 'translateZ(0)' }}>
          <motion.div className="absolute pointer-events-none" style={{ width: '150%', height: '150%', left: '-25%', top: '-25%', background: `radial-gradient(circle at center, ${t.color}${isLight ? '15' : '20'}, transparent 50%)`, x: translateX, y: translateY }} />
        </div>

        {/* أيقونة خافتة ضخمة في الخلفية (Watermark) */}
        <div className="absolute -bottom-8 -left-8 z-0 pointer-events-none opacity-[0.03] group-hover:opacity-[0.05] transition-all duration-500 group-hover:scale-110 group-hover:-rotate-12">
          {React.cloneElement(t.icon, { size: 160, strokeWidth: 1, color: isLight ? t.color : undefined })}
        </div>

        {/* التلميحات والأيقونات العلوية (نجمة المفضلة والشارة) */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none z-20">
          <div className={`pointer-events-auto p-1.5 rounded-lg backdrop-blur-md border transition-all duration-300 active:scale-95 ${isFavorite ? 'bg-yellow-500/10 border-yellow-500/20' : isLight ? 'bg-black/5 border-transparent hover:bg-yellow-500/10 hover:border-yellow-500/20' : 'bg-white/5 border-transparent hover:bg-yellow-500/10 hover:border-yellow-500/20'}`} onClick={(e) => { e.stopPropagation(); handleToggleFav(e); }}>
            <Star size={14} className={`cursor-pointer transition-colors ${isFavorite ? 'text-yellow-500 fill-yellow-500 drop-shadow-md' : isLight ? 'text-gray-400 hover:text-yellow-500' : 'text-gray-500 hover:text-yellow-500'}`} />
          </div>
          {t.badge && (
            <span className="px-2 py-1 text-[9px] font-black uppercase rounded-[6px] text-white shadow-sm tracking-widest border border-white/20" style={{ backgroundColor: t.color }}>{t.badge}</span>
          )}
        </div>
        
        {/* الإطار الزجاجي للأيقونة المركزية (تم رفعه لتوفير مساحة إضافية للنص في الهاتف) */}
        <div className="flex-1 flex items-center justify-center w-full mt-0 sm:mt-4 mb-1 sm:mb-2">
          <div className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 rounded-2xl border flex items-center justify-center relative overflow-hidden transition-all duration-300 group-hover:scale-110 group-hover:-rotate-[5deg] z-10 bg-opacity-50"
               style={{ 
                 color: t.color,
                 borderColor: isLight ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.15)',
                 backgroundColor: isLight ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.03)',
                 boxShadow: isLight ? 'inset 0 1px 2px rgba(255, 255, 255, 0.9)' : 'inset 0 1px 2px rgba(255, 255, 255, 0.1)'
               }}>
            {React.cloneElement(t.icon, { size: isTouch ? 26 : 32, strokeWidth: 1.25, className: "drop-shadow-md transition-transform duration-300 group-hover:scale-110" })}
          </div>
        </div>
        
        {/* التدرج الهرمي للنصوص (تم تأمينه بـ shrink-0 و min-h لمنع الانضغاط) */}
        <div className="w-full text-center pointer-events-none z-10 px-0.5 flex flex-col justify-end pb-1 shrink-0 min-h-[3rem]">
          <h3 className={`text-[12px] sm:text-[13.5px] font-bold line-clamp-2 leading-[1.2] tracking-tight mb-0.5 w-full break-words transition-colors duration-200 ${isLight ? 'text-gray-900 group-hover:text-black' : 'text-white group-hover:text-white'}`}>
            {t.title}
          </h3>
          <p className={`text-[10px] sm:text-[11px] font-light line-clamp-2 leading-[1.2] w-full break-words transition-colors duration-200 ${isLight ? 'text-gray-500 group-hover:text-gray-700' : 'text-gray-400 group-hover:text-gray-300'}`}>
            {t.desc}
          </p>
        </div>
      </motion.div>
      </motion.div>
      
      {/* حقن قائمة السياق في جذر الصفحة لتجنب مشاكل القص (Clipping) */}
      {contextMenu && createPortal(
        <AnimatePresence>
          <ToolContextMenu
            contextMenu={contextMenu}
            setContextMenu={setContextMenu}
            isLight={isLight}
            isFavorite={isFavorite}
            handleToggleFav={onToggleFav ? handleToggleFav : undefined}
            handleClick={handleClick}
            setShowDeleteConfirm={setShowDeleteConfirm}
            setIsConfirmedDelete={setIsConfirmedDelete}
            tr={tr}
          />
        </AnimatePresence>,
        document.body
      )}

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showDeleteConfirm && (
            <MasterResetModal 
              onClose={() => setShowDeleteConfirm(false)} 
              onConfirm={clearSystemMemory} 
              isLight={isLight} 
              isConfirmed={isConfirmedDelete} 
              setIsConfirmed={setIsConfirmedDelete} 
              tr={tr} 
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
});
