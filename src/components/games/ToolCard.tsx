import React, { useState, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";

interface ToolCardProps {
  title: string;
  icon: React.ReactNode;
  note?: string;
  accentColor: string;
  children: React.ReactNode;
  image?: string;
  className?: string;
  toolId?: string;
}

export default function ToolCard({ title, icon, note, accentColor, children, image, className = "" }: ToolCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // تأثير الفيزياء المغناطيسية 3D Tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useSpring(x, { stiffness: 400, damping: 30 });
  const mouseY = useSpring(y, { stiffness: 400, damping: 30 });
  const rotateX = useTransform(mouseY, [-0.5, 0.5], ["6deg", "-6deg"]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-6deg", "6deg"]);

  // تأثير الإضاءة المحيطية التفاعلية Spotlight
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;
    
    setMousePosition({ x: clientX, y: clientY });
    x.set(clientX / rect.width - 0.5);
    y.set(clientY / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  // صوت إلكتروني خافت جداً للمسة المستقبلية
  const handleMouseEnter = () => {
    setIsHovered(true);
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const audioCtx = new AudioContext();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.015, audioCtx.currentTime); // صوت خافت جداً لا يزعج
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) {}
  };

  return (
    <motion.div
      ref={cardRef}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative rounded-[2rem] border bg-[#0A0A0F]/60 backdrop-blur-3xl overflow-hidden transition-colors duration-300 ${className}`}
      initial={{ borderColor: 'rgba(255,255,255,0.05)' }}
      whileHover={{ borderColor: `${accentColor}80`, zIndex: 50, boxShadow: `0 10px 40px -10px ${accentColor}40, inset 0 0 20px ${accentColor}10` }}
    >
      {/* Pattern background to fill empty space */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.05] group-hover:opacity-[0.15] transition-opacity duration-500"
        style={{
          backgroundImage: `radial-gradient(${accentColor} 1.5px, transparent 1.5px)`,
          backgroundSize: '16px 16px',
          maskImage: 'radial-gradient(circle at center, black 10%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 10%, transparent 80%)'
        }}
      />

      {/* Center Background Icon overlay to fill space */}
      <div className="absolute right-0 top-0 bottom-0 w-1/2 z-0 flex items-center justify-end pr-10 pointer-events-none opacity-[0.02] group-hover:opacity-[0.06] transition-opacity duration-500 transform-gpu group-hover:scale-110 group-hover:-translate-x-4">
        {React.cloneElement(icon as React.ReactElement, { size: 160, strokeWidth: 1 })}
      </div>

      {/* تأثير الإضاءة المحيطية - Spotlight */}
      <div
        className="pointer-events-none absolute -inset-px rounded-[2rem] opacity-0 transition duration-300 group-hover:opacity-100 z-0"
        style={{ background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, ${accentColor}15, transparent 40%)` }}
      />

      {/* Card Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-full flex items-center justify-between p-6 cursor-pointer z-10 outline-none text-right"
      >
        <div className="flex items-center gap-4">
          <div
            className="flex items-center justify-center w-14 h-14 rounded-2xl shadow-inner border border-white/5 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6"
            style={{ backgroundColor: `${accentColor}15`, color: accentColor, boxShadow: `inset 0 0 20px ${accentColor}15` }}
          >
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-black text-gray-100 tracking-wide drop-shadow-md truncate transition-colors duration-300 group-hover:text-white" style={{ color: isHovered ? accentColor : undefined }}>{title}</h3>
            {note && <p className="text-sm text-gray-500 mt-1 line-clamp-1 transition-colors duration-300 group-hover:text-gray-300">{note}</p>}
          </div>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0, backgroundColor: isOpen ? `${accentColor}20` : 'rgba(255,255,255,0.05)' }}
          transition={{ duration: 0.3, type: "spring", bounce: 0.4 }}
          style={{ color: accentColor }}
          className="p-3 rounded-full border border-white/5 mr-4 shrink-0 transition-colors"
        >
          <ChevronDown size={20} />
        </motion.div>
      </button>

      {/* Expandable Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0, filter: "blur(5px)", y: -10 }}
            animate={{ 
              height: "auto", 
              opacity: 1, 
              y: 0,
              filter: "blur(0px)"
            }}
            exit={{ 
              height: 0, 
              opacity: 0, 
              y: -10,
              filter: "blur(5px)"
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden relative z-10"
          >
            <div className="px-6 pb-6 min-w-0 overflow-x-hidden">
              <div className="bg-black/40 rounded-2xl border border-white/5 shadow-inner overflow-hidden p-5 relative backdrop-blur-md">
                {children}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom accent line */}
      <div
        className="absolute bottom-0 left-0 h-[3px] w-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
      />
    </motion.div>
  );
}
