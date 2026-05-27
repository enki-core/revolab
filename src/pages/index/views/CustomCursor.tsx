import React, { useEffect } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { MousePointer2, Crosshair, Move, Grab, PenTool, Sparkles, Wand2, Ghost, Rocket, Sword, Triangle, Target, Flame, Zap, Star, Hexagon, Heart, Music, Coffee, Cloud, Droplet, Feather } from "lucide-react";

export default function CustomCursor({ appSettings, activeColor, isLight = false }: { appSettings: any, activeColor?: string, isLight?: boolean }) {
  
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // إعطاء الأولوية للون الذي يختاره المستخدم من الإعدادات
  const color = appSettings?.accentColor || activeColor || "#6C63FF";
  const size = appSettings?.cursorSize || 48;
  const speed = appSettings?.cursorSpeed || 50;
  const stiffness = 100 + (speed * 4); // 100 to 500
  const damping = 20 + (speed / 5); // 20 to 40

  const smoothX = useSpring(mouseX, { stiffness, damping, mass: 0.2 });
  const smoothY = useSpring(mouseY, { stiffness, damping, mass: 0.2 });
  
  const IconComponent = { pointer: MousePointer2, crosshair: Crosshair, move: Move, grab: Grab, pen: PenTool, sparkles: Sparkles, wand: Wand2, ghost: Ghost, rocket: Rocket, sword: Sword, triangle: Triangle, target: Target, flame: Flame, zap: Zap, star: Star, hexagon: Hexagon, heart: Heart, music: Music, coffee: Coffee, cloud: Cloud, droplet: Droplet, feather: Feather }[appSettings?.cursorShape as string] || null;

  useEffect(() => {
    let rafId: number;
    const updateMousePosition = (e: MouseEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      });
    };
    window.addEventListener("mousemove", updateMousePosition, { passive: true });
    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [mouseX, mouseY]);

  return (
    <>
      {appSettings?.cursorDot !== false && (
        <motion.div
          className={`fixed top-0 left-0 w-3 h-3 rounded-full pointer-events-none z-[999999] ${!isLight ? 'mix-blend-difference' : 'shadow-md'}`}
          style={{ x: mouseX, y: mouseY, translateX: "-50%", translateY: "-50%", backgroundColor: color, willChange: 'transform' }}
        />
      )}
      
      {appSettings?.cursorShape !== 'none' && (
        <motion.div
          className={`fixed top-0 left-0 flex items-center justify-center pointer-events-none z-[999998] ${!isLight ? 'mix-blend-difference' : 'opacity-80'}`}
          style={{ x: smoothX, y: smoothY, translateX: "-50%", translateY: "-50%", width: size, height: size, color: color, willChange: 'transform' }}
        >
          {IconComponent ? <IconComponent size={size * 0.6} /> : <div className="w-full h-full rounded-full border-[2px]" style={{ borderColor: color }} />}
        </motion.div>
      )}
    </>
  );
}
