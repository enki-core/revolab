import React, { useState, useRef, useEffect } from 'react';
import { Delete, Equal } from 'lucide-react';
import { useLanguage } from '../../pages/index/hooks/useLanguage';
import { getTranslator } from '../../pages/index/utils/translator';

export default function CyberCalculator() {
  const { language } = useLanguage();
  const t = getTranslator(language);

  const [equation, setEquation] = useState('');
  const [result, setResult] = useState('0');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [equation]);

  const addToEquation = (val: string) => {
    const lastChar = equation.slice(-1);
    const operators = ['+', '-', '*', '/', '.', '^'];
    if (operators.includes(lastChar) && operators.includes(val)) return;
    
    setEquation(prev => prev + val);
  };

  const calculate = () => {
    try {
      if (!equation.trim()) return;
      let formattedEq = equation
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/\^/g, '**')
        .replace(/%/g, '/100')
        .replace(/√\(/g, 'Math.sqrt(');

      const openBrackets = (formattedEq.match(/\(/g) || []).length;
      const closeBrackets = (formattedEq.match(/\)/g) || []).length;
      for (let i = 0; i < openBrackets - closeBrackets; i++) {
        formattedEq += ')';
      }

      // eslint-disable-next-line no-new-func
      const evalResult = new Function(`return ${formattedEq}`)();
      if (isNaN(evalResult) || !isFinite(evalResult)) throw new Error();
      
      setResult(Number(evalResult.toFixed(8)).toString());
    } catch (error) {
      setResult(t('خطأ'));
    }
  };

  const clear = () => {
    setEquation('');
    setResult('0');
  };

  const deleteLast = () => {
    setEquation(prev => prev.slice(0, -1));
  };

  const btnClass = "h-12 rounded-lg flex items-center justify-center text-sm font-bold transition-all active:scale-90 border border-gray-200 dark:border-gray-700/60 hover:bg-gray-100 dark:hover:bg-gray-700/50";

  return (
    <div className="flex flex-col space-y-3" dir="ltr">
      <div className="bg-gray-100 dark:bg-gray-900/70 p-4 rounded-xl border border-gray-200 dark:border-gray-700/60 overflow-hidden" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <div 
          ref={scrollRef}
          className="text-xs text-indigo-500 dark:text-indigo-400 font-mono h-5 overflow-x-auto whitespace-nowrap mb-1 custom-scrollbar scroll-smooth"
        >
          {equation || '0'}
        </div>
        <div className="text-2xl font-black text-gray-800 dark:text-gray-100 truncate font-mono text-right">
          {result}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        <button onClick={() => addToEquation('(')} className={`${btnClass} bg-gray-50 dark:bg-gray-800 text-indigo-500 dark:text-indigo-400`}> ( </button>
        <button onClick={() => addToEquation(')')} className={`${btnClass} bg-gray-50 dark:bg-gray-800 text-indigo-500 dark:text-indigo-400`}> ) </button>
        <button onClick={() => addToEquation('^')} className={`${btnClass} bg-gray-50 dark:bg-gray-800 text-indigo-500 dark:text-indigo-400`}>xʸ</button>
        <button onClick={() => addToEquation('√(')} className={`${btnClass} bg-gray-50 dark:bg-gray-800 text-indigo-500 dark:text-indigo-400`}>√</button>

        <button onClick={clear} className={`${btnClass} bg-red-100 dark:bg-red-500/10 text-red-500 border-red-200 dark:border-red-500/20`}>{t("مسح")}</button>
        <button onClick={deleteLast} className={`${btnClass} bg-gray-50 dark:bg-gray-800 text-gray-500`}><Delete size={18}/></button>
        <button onClick={() => addToEquation('%')} className={`${btnClass} bg-gray-50 dark:bg-gray-800 text-indigo-500 dark:text-indigo-400`}>%</button>
        <button onClick={() => addToEquation('/')} className={`${btnClass} bg-blue-100 dark:bg-blue-500/10 text-blue-500 border-blue-200 dark:border-blue-500/20`}>÷</button>

        {[7, 8, 9].map(n => <button key={n} onClick={() => addToEquation(String(n))} className={`${btnClass} bg-white dark:bg-gray-800/50 text-gray-800 dark:text-gray-200`}>{n}</button>)}
        <button onClick={() => addToEquation('*')} className={`${btnClass} bg-blue-100 dark:bg-blue-500/10 text-blue-500 border-blue-200 dark:border-blue-500/20`}>×</button>

        {[4, 5, 6].map(n => <button key={n} onClick={() => addToEquation(String(n))} className={`${btnClass} bg-white dark:bg-gray-800/50 text-gray-800 dark:text-gray-200`}>{n}</button>)}
        <button onClick={() => addToEquation('-')} className={`${btnClass} bg-blue-100 dark:bg-blue-500/10 text-blue-500 border-blue-200 dark:border-blue-500/20`}>-</button>

        {[1, 2, 3].map(n => <button key={n} onClick={() => addToEquation(String(n))} className={`${btnClass} bg-white dark:bg-gray-800/50 text-gray-800 dark:text-gray-200`}>{n}</button>)}
        <button onClick={() => addToEquation('+')} className={`${btnClass} bg-blue-100 dark:bg-blue-500/10 text-blue-500 border-blue-200 dark:border-blue-500/20`}>+</button>

        <button onClick={() => addToEquation('0')} className={`${btnClass} bg-white dark:bg-gray-800/50 text-gray-800 dark:text-gray-200`}>0</button>
        <button onClick={() => addToEquation('.')} className={`${btnClass} bg-white dark:bg-gray-800/50 text-gray-800 dark:text-gray-200`}>.</button>
        <button onClick={calculate} className={`${btnClass} col-span-2 bg-green-500 text-white shadow-lg shadow-green-500/20 dark:shadow-green-500/10 border-green-600`}>
          <Equal size={20}/>
        </button>
      </div>
    </div>
  );
}
