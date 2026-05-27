import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsTouchDevice } from "@/pages/index/shared/hooks";

export const SleekTooltip = ({ children, text, isLight, className = "" }: { children: React.ReactNode, text: string, isLight?: boolean, className?: string }) => {
  const isTouch = useIsTouchDevice();
  const [show, setShow] = React.useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleEnter = () => {
    if (isTouch) return;
    timeoutRef.current = setTimeout(() => setShow(true), 300);
  };
  const handleLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShow(false);
  };

  return (
    <div className={`relative flex items-center justify-center ${className}`} onMouseEnter={handleEnter} onMouseLeave={handleLeave} onFocus={handleEnter} onBlur={handleLeave}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 5, scale: 0.9 }} transition={{ duration: 0.2 }} className={`absolute -top-10 px-3 py-1.5 text-[11px] font-bold rounded-[calc(var(--global-radius)*0.3)] whitespace-nowrap pointer-events-none z-[99999] shadow-xl border ${isLight ? 'bg-gray-900 text-white border-gray-800' : 'bg-white text-gray-900 border-gray-200'}`}>
            {text}
            <div className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 border-[5px] border-transparent ${isLight ? 'border-t-gray-900' : 'border-t-white'}`} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
