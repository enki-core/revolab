import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, Check } from "lucide-react";

export function DesktopLangMenu({ language, setLanguage, isLight, tr, currentLangLabel }: any) {
  const [showLangMenu, setShowLangMenu] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) setShowLangMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const langs = [ 
    { id: 'ar', icon: '🇸🇦', label: tr('العربية', 'Arabic', 'Árabe', 'Arabe', '阿拉伯语', 'अरबी', 'Árabe', 'Арабский', 'Arab', 'Arabisch', 'アラビア語', '아랍어') },
    { id: 'en', icon: '🇺🇸', label: tr('الإنجليزية', 'English', 'Inglés', 'Anglais', '英语', 'अंग्रेज़ी', 'Inglês', 'Английский', 'Inggris', 'Englisch', '英語', '영어') },
    { id: 'es', icon: '🇪🇸', label: tr('الإسبانية', 'Spanish', 'Español', 'Espagnol', '西班牙语', 'स्पेनिश', 'Espanhol', 'Испанский', 'Spanyol', 'Spanisch', 'スペイン語', '스페인어') },
    { id: 'fr', icon: '🇫🇷', label: tr('الفرنسية', 'French', 'Francés', 'Français', '法语', 'फ़्रेंच', 'Francês', 'Французский', 'Prancis', 'Französisch', 'フランス語', '프랑스어') },
    { id: 'zh', icon: '🇨🇳', label: tr('الصينية', 'Chinese', 'Chino', 'Chinois', '中文', 'चीनी', 'Chinês', 'Китайский', 'Cina', 'Chinesisch', '中国語', '중국어') },
    { id: 'hi', icon: '🇮🇳', label: tr('الهندية', 'Hindi', 'Hindi', 'Hindi', '印地语', 'हिन्दी', 'Hindi', 'Хинди', 'Hindi', 'Hindi', 'ヒンディー語', '힌디어') },
    { id: 'pt', icon: '🇵🇹', label: tr('البرتغالية', 'Portuguese', 'Portugués', 'Portugais', '葡萄牙语', 'पुर्तगाली', 'Português', 'Португальский', 'Portugis', 'Portugiesisch', 'ポルトガル語', '포르투갈어') },
    { id: 'ru', icon: '🇷🇺', label: tr('الروسية', 'Russian', 'Ruso', 'Russe', '俄语', 'रूसी', 'Russo', 'Русский', 'Rusia', 'Russisch', 'ロシア語', '러시아어') },
    { id: 'id', icon: '🇮🇩', label: tr('الإندونيسية', 'Indonesian', 'Indonesio', 'Indonésien', '印尼语', 'इन्डोनेशियाई', 'Indonésio', 'Индонезийский', 'Indonesia', 'Indonesisch', 'インドネシア語', '인도네시아어') },
    { id: 'de', icon: '🇩🇪', label: tr('الألمانية', 'German', 'Alemán', 'Allemand', '德语', 'जर्मन', 'Alemão', 'Немецкий', 'Jerman', 'Deutsch', 'ドイツ語', '독일어') },
    { id: 'ja', icon: '🇯🇵', label: tr('اليابانية', 'Japanese', 'Japonés', 'Japonais', '日语', 'जापानी', 'Japonês', 'Японский', 'Jepang', 'Japanisch', '日本語', '일본어') },
    { id: 'ko', icon: '🇰🇷', label: tr('الكورية', 'Korean', 'Coreano', 'Coréen', '韩语', '한국어', 'Coreano', 'Корейский', 'Korea', 'Koreanisch', '韓国語', '한국어') }
  ];
  const activeLang = langs.find(l => l.id === language) || langs[0];

  return (
    <div className="relative" ref={langMenuRef}>
      <button onClick={() => setShowLangMenu(!showLangMenu)} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ml-2 transition-all active:scale-95 border ${isLight ? 'bg-black/5 hover:bg-black/10 text-gray-700 border-black/10' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'}`} title={tr("تغيير اللغة", "Change Language", "Cambiar Idioma", "Changer de langue", "更改语言", "भाषा बदलें", "Mudar Idioma", "Изменить язык", "Ubah Bahasa", "Sprache ändern", "言語を変更", "언어 변경")}>
        <Globe size={14} />
        <span className="text-[10px] font-bold uppercase tracking-widest">{activeLang.label}</span>
      </button>
      <AnimatePresence>
        {showLangMenu && (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.9 }} className={`absolute top-full mt-3 right-0 w-[340px] p-3 rounded-2xl border shadow-2xl backdrop-blur-xl flex flex-col gap-2 ${isLight ? 'bg-white/95 border-gray-200' : 'bg-[#16161a]/95 border-white/10'}`}>
            <div className={`text-xs font-bold px-2 pb-2 mb-1 border-b ${isLight ? 'border-gray-100 text-gray-500' : 'border-white/5 text-gray-400'}`}>
              {tr('اختر لغة النظام', 'Choose System Language', 'Elija el idioma del sistema', 'Choisissez la langue', '选择系统语言', 'सिस्टम भाषा चुनें', 'Escolha o idioma', 'Выберите язык', 'Pilih bahasa', 'Sprache wählen', '言語を選択', '언어 선택')}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {langs.map(lng => (
                <button key={lng.id} onClick={() => { setLanguage?.(lng.id); setShowLangMenu(false); }} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-all outline-none active:scale-95 relative overflow-hidden group ${language === lng.id ? (isLight ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm border' : 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)] border') : (isLight ? 'bg-transparent text-gray-700 hover:bg-gray-100 border-transparent border' : 'bg-transparent text-gray-300 hover:bg-white/10 border-transparent border')}`}>
                  <span className="text-lg leading-none drop-shadow-sm">{lng.icon}</span>
                  <span className="flex-1 text-right truncate">{lng.label}</span>
                  {language === lng.id && <Check size={16} strokeWidth={3} className="shrink-0" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
