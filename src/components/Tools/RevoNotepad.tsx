import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, Maximize2, Minimize2, 
  Upload, Trash2, Save 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../pages/index/hooks/useLanguage';
import { getTranslator } from '../../pages/index/utils/translator';

export default function RevoNotepad() {
  const { language } = useLanguage();
  const t = getTranslator(language);

  const [content, setContent] = useState('');
  const [fileName, setFileName] = useState('note.txt');
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleTextareaScroll = () => {
    if (lineNumbersRef.current && textareaRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  useEffect(() => {
    handleTextareaScroll();
  }, [content]);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const savedContent = localStorage.getItem('revo_notepad_content');
    const savedFileName = localStorage.getItem('revo_notepad_filename');
    if (savedContent) setContent(savedContent);
    if (savedFileName) setFileName(savedFileName);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      localStorage.setItem('revo_notepad_content', content);
      localStorage.setItem('revo_notepad_filename', fileName);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [content, fileName]);

  const stats = {
    chars: content.length,
    words: content.trim() === '' ? 0 : content.trim().split(/\s+/).length,
    lines: content.split('\n').length
  };

  const exportContent = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importContent = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setContent(event.target?.result as string);
    };
    reader.readAsText(file);
  };

  return (
    <div 
      ref={containerRef}
      className={`flex flex-col w-full max-w-5xl mx-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700/80 overflow-hidden shadow-2xl transition-colors duration-300 ${isFullScreen ? 'h-screen max-w-none rounded-none border-none' : 'h-[700px] rounded-xl'}`} 
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-700/80 p-3 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3 px-2">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 rounded-lg border border-indigo-200 dark:border-indigo-500/20">
            <FileText size={20}/>
          </div>
          <span className="text-gray-800 dark:text-white font-black text-sm tracking-tight uppercase">{t("Revo Notepad")}</span>
        </div>
        
        <button onClick={toggleFullScreen} className="p-3 bg-gray-200 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 rounded-xl hover:text-black dark:hover:text-white transition-colors">
          {isFullScreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>

      <div className="flex-1 relative overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="absolute inset-0 flex flex-col p-4 gap-4"
        >
          <div className="flex justify-between items-center bg-gray-100 dark:bg-gray-800/60 p-2 rounded-xl border border-gray-200 dark:border-gray-700/80">
            <input 
              type="text" 
              value={fileName} 
              onChange={(e) => setFileName(e.target.value)} 
              className="bg-transparent border-none outline-none text-gray-500 dark:text-gray-400 text-sm px-4 font-mono w-48 focus:text-indigo-500 dark:focus:text-indigo-400 transition-colors"
            />
            <div className="flex gap-2">
              <label className="p-2.5 bg-gray-200 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white rounded-lg cursor-pointer transition-colors" title={t("استيراد ملف")}>
                <Upload size={18}/>
                <input type="file" accept=".txt" className="hidden" onChange={importContent} />
              </label>
              <button onClick={() => setContent('')} className="p-2.5 bg-gray-200 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 hover:text-red-400 rounded-lg transition-colors" title={t("مسح الكل")}>
                <Trash2 size={18}/>
              </button>
              <button onClick={exportContent} className="px-5 py-2.5 bg-indigo-500 text-white hover:bg-indigo-600 rounded-lg transition-all shadow-lg dark:shadow-indigo-500/10 flex items-center gap-2 font-bold text-xs" title={t("حفظ الملف")}>
                <Save size={16}/> {t("حفظ الملف")}
              </button>
            </div>
          </div>

          <div className="flex-1 flex bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700/80 overflow-hidden font-mono shadow-inner">
            <div ref={lineNumbersRef} className="w-12 bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700/80 py-6 flex flex-col items-center text-gray-400 dark:text-gray-500 text-[11px] select-none overflow-hidden">
              {content.split('\n').map((_, i) => (
                <div key={i} className="h-6 leading-6">{i + 1}</div>
              ))}
            </div>
            
            <textarea 
              ref={textareaRef} 
              value={content} 
              onChange={(e) => setContent(e.target.value)} 
              onScroll={handleTextareaScroll} 
              placeholder={t("ابدأ بكتابة أفكارك المذهلة هنا...")} 
              className="flex-1 bg-transparent text-gray-800 dark:text-gray-100 p-6 py-6 outline-none resize-none text-sm leading-6 overflow-y-auto custom-scrollbar whitespace-pre" 
              spellCheck={false} 
            />
          </div>

          <div className="flex items-center justify-between px-6 py-3 bg-gray-100 dark:bg-gray-800/60 rounded-xl border border-gray-200 dark:border-gray-700/80 shrink-0">
            <div className="flex gap-6 text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">
              <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div> <span>{t("الأسطر:")}</span> <span className="text-gray-700 dark:text-gray-300">{stats.lines}</span></div>
              <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> <span>{t("الكلمات:")}</span> <span className="text-gray-700 dark:text-gray-300">{stats.words}</span></div>
              <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-red-500"></div> <span>{t("الأحرف:")}</span> <span className="text-gray-700 dark:text-gray-300">{stats.chars}</span></div>
            </div>
            <div className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">UTF-8</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
