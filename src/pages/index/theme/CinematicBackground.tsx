import React from "react";
import { motion, MotionValue } from "framer-motion";

export function CinematicBackground({ 
  bgXSpring, bgYSpring, isLight 
}: { 
  bgXSpring: MotionValue<number>, bgYSpring: MotionValue<number>, isLight: boolean 
}) {
  return (
    <motion.div style={{ x: bgXSpring, y: bgYSpring }} className={`fixed inset-0 z-0 pointer-events-none overflow-hidden ${isLight ? 'bg-[#e5e7eb]' : 'bg-[#030305]'} transform-gpu will-change-transform`}>
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse transform-gpu will-change-transform" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-cyan-600/10 blur-[150px] rounded-full animate-pulse transform-gpu will-change-transform" style={{ animationDuration: '12s', animationDelay: '2s' }} />
      <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] bg-fuchsia-600/5 blur-[120px] rounded-full animate-pulse transform-gpu will-change-transform" style={{ animationDuration: '10s', animationDelay: '4s' }} />
      
      <div className={`absolute inset-0 ${isLight ? 'opacity-40 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.05)_1px,transparent_1px)]' : 'opacity-20 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)]'} bg-[size:24px_24px] transform-gpu`} />
      
      <div className={`absolute inset-0 ${isLight ? 'bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] opacity-50' : 'bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] opacity-30'} bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)] transform-gpu`} />
    </motion.div>
  );
}
