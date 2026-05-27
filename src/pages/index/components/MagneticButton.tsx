import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function MagneticButton({ children, onClick, className, 'data-nav-category': dataNavCategory }: any) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const springConfig = { stiffness: 300, damping: 20, mass: 0.2 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const rectRef = useRef<DOMRect | null>(null);

  const handleMouseEnter = () => {
    if (ref.current) rectRef.current = ref.current.getBoundingClientRect();
  };

  const handleMouse = (e: React.MouseEvent) => {
    if (!rectRef.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = rectRef.current;
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    x.set(middleX * 0.25);
    y.set(middleY * 0.25);
  };

  const reset = () => { x.set(0); y.set(0); };

  return (
    <motion.button type="button" ref={ref} onClick={onClick} data-nav-category={dataNavCategory} onMouseEnter={handleMouseEnter} onMouseMove={handleMouse} onMouseLeave={reset} style={{ x: springX, y: springY }} whileTap={{ scale: 0.95, transition: { type: "spring", stiffness: 400, damping: 17 } }} className={className}>
      {children}
    </motion.button>
  );
}
