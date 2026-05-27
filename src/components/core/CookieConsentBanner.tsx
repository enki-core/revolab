import React, { useState, useEffect } from 'react';

const CookieConsentBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // تحقق مما إذا كان المستخدم قد وافق بالفعل
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAccept = () => {
    // احفظ الموافقة واخفي الشريط
    localStorage.setItem('cookie-consent', 'true');
    setShowBanner(false);
  };

  if (!showBanner) {
    return null;
  }

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 bg-gray-900 bg-opacity-90 text-white p-4 z-50 flex flex-col md:flex-row justify-between items-center shadow-lg" 
      dir="auto"
    >
      <p className="text-sm md:text-base mb-2 md:mb-0">
        نحن نستخدم ملفات تعريف الارتباط الضرورية والوظيفية لضمان عمل التطبيق وتحسين تجربتك. نحن لا نستخدمها للتتبع. لمعرفة المزيد، اقرأ{' '}
        <a href="/COOKIES_POLICY.md" target="_blank" rel="noopener noreferrer" className="underline text-indigo-400 hover:text-indigo-300">
          سياسة ملفات تعريف الارتباط
        </a>.
      </p>
      <button 
        onClick={handleAccept} 
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-200 flex-shrink-0"
      >
        أوافق
      </button>
    </div>
  );
};

export default CookieConsentBanner;
