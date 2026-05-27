import React from "react";
import { MousePointer2, Crosshair, Move, Grab, PenTool, Sparkles, Wand2, Ghost, Rocket, Sword, Triangle, Target, Flame, Zap, Star, Hexagon, Heart, Music, Coffee, Cloud, Droplet, Feather } from "lucide-react";

export const getCursorShapes = (tr: (ar: string, en: string, es: string) => string) => [
  { id: 'default', name: tr('دائرة عادية', 'Default', 'Normal'), icon: <div className="w-3 h-3 rounded-full border-2 border-current" /> },
  { id: 'pointer', name: tr('كلاسيكي', 'Classic', 'Clásico'), icon: <MousePointer2 size={16} /> },
  { id: 'crosshair', name: tr('تصويب', 'Crosshair', 'Mira'), icon: <Crosshair size={16} /> },
  { id: 'move', name: tr('تحريك', 'Move', 'Mover'), icon: <Move size={16} /> },
  { id: 'grab', name: tr('يد', 'Hand', 'Mano'), icon: <Grab size={16} /> },
  { id: 'pen', name: tr('قلم', 'Pen', 'Lápiz'), icon: <PenTool size={16} /> },
  { id: 'sparkles', name: tr('نجوم', 'Sparkles', 'Destellos'), icon: <Sparkles size={16} /> },
  { id: 'wand', name: tr('عصا', 'Wand', 'Varita'), icon: <Wand2 size={16} /> },
  { id: 'ghost', name: tr('شبح', 'Ghost', 'Fantasma'), icon: <Ghost size={16} /> },
  { id: 'rocket', name: tr('صاروخ', 'Rocket', 'Cohete'), icon: <Rocket size={16} /> },
  { id: 'sword', name: tr('سيف', 'Sword', 'Espada'), icon: <Sword size={16} /> },
  { id: 'triangle', name: tr('مثلث', 'Triangle', 'Triángulo'), icon: <Triangle size={16} /> },
  { id: 'target', name: tr('هدف', 'Target', 'Objetivo'), icon: <Target size={16} /> },
  { id: 'flame', name: tr('نار', 'Flame', 'Llama'), icon: <Flame size={16} /> },
  { id: 'zap', name: tr('صاعقة', 'Zap', 'Rayo'), icon: <Zap size={16} /> },
  { id: 'star', name: tr('نجمة', 'Star', 'Estrella'), icon: <Star size={16} /> },
  { id: 'hexagon', name: tr('سداسي', 'Hexagon', 'Hexágono'), icon: <Hexagon size={16} /> },
  { id: 'heart', name: tr('قلب', 'Heart', 'Corazón'), icon: <Heart size={16} /> },
  { id: 'music', name: tr('موسيقى', 'Music', 'Música'), icon: <Music size={16} /> },
  { id: 'coffee', name: tr('قهوة', 'Coffee', 'Café'), icon: <Coffee size={16} /> },
  { id: 'cloud', name: tr('غيمة', 'Cloud', 'Nube'), icon: <Cloud size={16} /> },
  { id: 'droplet', name: tr('قطرة', 'Droplet', 'Gota'), icon: <Droplet size={16} /> },
  { id: 'feather', name: tr('ريشة', 'Feather', 'Pluma'), icon: <Feather size={16} /> }
];
