import React from "react";
import { motion } from "framer-motion";
import { navItems } from "../config/toolsConfig";

export function MobileBottomNav({ activeCategory, setActiveCategory, isLight, tr }: any) {
  return (
    <div className="flex items-center justify-between p-1 sm:p-1.5 rounded-[2.5rem] w-[95vw] max-w-[380px] mx-auto" style={{ backgroundColor: isLight ? 'rgba(255, 255, 255, 0.75)' : 'rgba(20, 20, 25, 0.75)', backdropFilter: 'blur(24px) saturate(180%)', border: isLight ? '1px solid rgba(255, 255, 255, 0.8)' : '1px solid rgba(255, 255, 255, 0.15)', boxShadow: isLight ? '0 10px 40px -10px rgba(0,0,0,0.15)' : '0 10px 40px -10px rgba(0,0,0,0.6)' }}>
      {navItems.map(item => {
        const isActive = activeCategory === item.id;
        return (
          <motion.button layout whileTap={{ scale: 0.85, transition: { type: "spring", stiffness: 600, damping: 20 } }} key={item.id} data-nav-category={item.id} onClick={() => { if (navigator.vibrate) navigator.vibrate(15); setActiveCategory(item.id); }} className={`relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full z-10 outline-none overflow-hidden transition-all duration-100 shrink-0 ${isLight ? 'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-300 focus-visible:ring-offset-[#e5e7eb]' : 'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-600 focus-visible:ring-offset-[#050507]'}`} style={{ color: isActive ? '#fff' : (isLight ? '#6b7280' : '#9ca3af') }}>
            {isActive && (
              <motion.div layoutId="mobile-nav-active-pill" className="absolute inset-0 z-0" style={{ backgroundColor: item.color, borderRadius: '9999px', boxShadow: `0 4px 15px ${item.color}50` }} transition={{ type: "spring", stiffness: 600, damping: 30, mass: 0.4 }} />
            )}
            <motion.div layout className="relative z-10 flex items-center justify-center pointer-events-none transition-all duration-100">
              {React.cloneElement(item.icon as React.ReactElement, { size: isActive ? 22 : 24, strokeWidth: isActive ? 2.5 : 1.5, className: `transition-all duration-100 shrink-0 ${isActive ? 'drop-shadow-sm' : 'hover:text-gray-900 dark:hover:text-gray-200'}` })}
            </motion.div>
          </motion.button>
        )
      })}
    </div>
  );
}
