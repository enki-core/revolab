import { useEffect } from "react";
import { useMotionValue, useSpring } from "framer-motion";

export function useMouseParallax() {
  const bgX = useMotionValue(0); 
  const bgY = useMotionValue(0);
  const bgXSpring = useSpring(bgX, { stiffness: 40, damping: 40 });
  const bgYSpring = useSpring(bgY, { stiffness: 40, damping: 40 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => { bgX.set((e.clientX / window.innerWidth - 0.5) * -60); bgY.set((e.clientY / window.innerHeight - 0.5) * -60); };
    window.addEventListener('mousemove', handleMouseMove); 
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [bgX, bgY]);

  return { bgXSpring, bgYSpring };
}