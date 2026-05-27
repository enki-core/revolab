import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Copy, Check, Share2, Send, MessageCircle,
  Instagram, Smartphone, MoreHorizontal, Globe, Facebook, Phone
} from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  tool?: { id: string; title: string };
  isLight?: boolean;
  tr: any;
}

export function ShareModal({ isOpen, onClose, tool, isLight, tr }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = tool
    ? `${window.location.origin}/?tool=${tool.id}`
    : window.location.origin;

  const shareText = tool
    ? `جرب هذه الأداة الرائعة في مختبر ريفو: ${tool.title}`
    : `استكشف مختبر ريفو - مجموعة أدوات متكاملة`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: tool?.title || 'Revo Lab',
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.log('User cancelled or error:', err);
      }
    } else {
      handleCopy();
    }
  };

  const socialLinks = [
    {
      name: 'WhatsApp',
      icon: <MessageCircle size={20} />,
      color: '#25D366',
      url: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`
    },
    {
      name: 'Telegram',
      icon: <Send size={20} />,
      color: '#0088cc',
      url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`
    },
    {
      name: 'Instagram',
      icon: <Instagram size={20} />,
      color: '#E4405F',
      url: `https://instagram.com`
    },
    {
      name: 'Facebook',
      icon: <Facebook size={20} />,
      color: '#1877F2',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
    },
    {
      name: 'Viber',
      icon: <Phone size={20} />,
      color: '#7360f2',
      url: `viber://forward?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`
    },
    {
      name: 'TikTok',
      icon: <Smartphone size={20} />,
      color: '#000000',
      url: `https://tiktok.com`
    },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className={`relative w-full max-w-[400px] overflow-hidden rounded-[2.5rem] border ${isLight ? 'bg-white border-gray-200 shadow-2xl' : 'bg-[#0D0D12] border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.8)]'}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 pb-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-500 border border-indigo-500/20">
                <Share2 size={20} />
              </div>
              <h2 className={`text-lg font-black uppercase tracking-widest ${isLight ? 'text-gray-900' : 'text-white'}`}>
                {tr('مشاركة', 'Share', 'Compartir')}
              </h2>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-full transition-all ${isLight ? 'hover:bg-gray-100 text-gray-500' : 'hover:bg-white/10 text-gray-400'}`}
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 pt-2 space-y-6">
            {/* Tool Preview (if applicable) */}
            <div className={`p-4 rounded-2xl border ${isLight ? 'bg-gray-50 border-gray-100' : 'bg-white/5 border-white/5'} flex items-center gap-4`}>
              <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                {tool ? <Globe size={24} /> : <Globe size={24} />}
              </div>
              <div className="flex-1 overflow-hidden text-right">
                <p className={`text-xs font-black truncate ${isLight ? 'text-gray-900' : 'text-white'}`}>
                  {tool ? tool.title : 'Revo Lab'}
                </p>
                <p className="text-[10px] text-gray-500 truncate font-mono mt-0.5">
                  {shareUrl.replace('https://', '')}
                </p>
              </div>
            </div>

            {/* Quick Share Grid */}
            <div className="grid grid-cols-3 gap-3">
              {socialLinks.map((social) => (
                <button
                  key={social.name}
                  onClick={(e) => {
                    if (social.name === 'Instagram' || social.name === 'TikTok') {
                      handleCopy();
                      setTimeout(() => window.open(social.url, '_blank'), 500);
                    } else {
                      window.open(social.url, '_blank');
                    }
                  }}
                  className="flex flex-col items-center gap-2 group outline-none"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 active:scale-95 shadow-lg"
                    style={{ backgroundColor: `${social.color}20`, color: social.color, border: `1px solid ${social.color}30` }}
                  >
                    {social.icon}
                  </div>
                  <span className="text-[9px] font-black uppercase text-gray-500 group-hover:text-gray-300 transition-colors">
                    {social.name}
                  </span>
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={handleCopy}
                className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-black text-xs uppercase transition-all active:scale-95 border ${isLight ? 'bg-indigo-600 text-white border-indigo-700 shadow-indigo-600/20' : 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/30'} shadow-lg`}
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? tr('تم النسخ', 'COPIED', 'COPIADO') : tr('نسخ الرابط', 'COPY LINK', 'COPIAR')}
              </button>

              <button
                onClick={handleNativeShare}
                className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-black text-xs uppercase transition-all active:scale-95 border ${isLight ? 'bg-gray-100 text-gray-700 border-gray-200' : 'bg-white/5 text-gray-300 border-white/5 hover:bg-white/10'}`}
              >
                <MoreHorizontal size={18} />
                {tr('المزيد من الخيارات', 'MORE OPTIONS', 'MÁS OPCIONES')}
              </button>
            </div>
          </div>

          {/* Footer Decoration */}
          <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
