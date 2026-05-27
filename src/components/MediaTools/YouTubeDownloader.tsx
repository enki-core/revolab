import React, { useState } from 'react';
import axios from 'axios';

const YouTubeDownloader: React.FC = () => {
  // --- إعدادات القفل ---
  // غير القيمة إلى false عندما تريد فتح الموقع للعمل
  const [isMaintenance] = useState(true); 
  
  const [videoUrl, setVideoUrl] = useState('');
  const [status, setStatus] = useState('');
  const [progress, setProgress] = useState(0);

  const handleDownload = async () => {
    if (!videoUrl) {
      setStatus('الرجاء وضع رابط فيديو أولاً');
      return;
    }

    setStatus('🔍 جاري استخراج الرابط المباشر (عبر محرك Cobalt)...');
    setProgress(10);
    
    try {
      const response = await axios.post('https://api.cobalt.tools/api/json', {
        url: videoUrl,
        videoQuality: '720',
        filenamePattern: 'basic'
      }, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      const downloadUrl = response.data.url;
      if (!downloadUrl) throw new Error('فشل استخراج الرابط.');

      setStatus('📥 تم استخراج الرابط! جاري التحميل للجهاز...');
      setProgress(40);

      const videoResponse = await axios({
        url: downloadUrl,
        method: 'GET',
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          const total = progressEvent.total || 100;
          const current = progressEvent.loaded;
          setProgress(Math.round((current * 100) / total));
        },
      });

      const blob = new Blob([videoResponse.data], { type: 'video/mp4' });
      const localUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = localUrl;
      a.download = `video_${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(localUrl);
      
      setStatus('✅ اكتمل التحميل بنجاح!');
      setProgress(100);

    } catch (error: any) {
      setStatus(`❌ فشل: المحرك مشغول أو هناك قيود CORS حالياً`);
    }
  };

  // --- واجهة قفل الصيانة ---
  if (isMaintenance) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950 text-white font-mono p-4">
        <div className="relative p-10 border-2 border-red-500 bg-black shadow-[0_0_50px_rgba(239,68,68,0.2)] rounded-lg text-center max-w-lg overflow-hidden">
          {/* خلفية جمالية متحركة بسيطة */}
          <div className="absolute top-0 left-0 w-full h-1 bg-red-500 animate-pulse"></div>
          
          <div className="text-6xl mb-6">⚠️</div>
          <h1 className="text-3xl font-black mb-4 tracking-tighter text-red-500 uppercase">
            النظام قيد التحديث
          </h1>
          <p className="text-gray-400 mb-8 leading-relaxed">
            نحن نقوم بتحسين خوارزميات المعالجة لتوفير تجربة تحميل أسرع وأكثر استقراراً. 
            <br /> <span className="text-red-400/50 text-sm">عودوا قريباً، النظام في وضع الترقية التقنية حالياً.</span>
          </p>
          
          <div className="flex justify-center gap-2">
            <div className="w-3 h-3 bg-red-600 rounded-full animate-bounce"></div>
            <div className="w-3 h-3 bg-red-600 rounded-full animate-bounce [animation-delay:-.3s]"></div>
            <div className="w-3 h-3 bg-red-600 rounded-full animate-bounce [animation-delay:-.5s]"></div>
          </div>

          <p className="mt-10 text-[10px] uppercase opacity-30 tracking-[0.3em]">
            البروتوكول الأمني: نشط | شبكة كلاودفلير
          </p>
        </div>
      </div>
    );
  }

  // --- الواجهة العادية (تظهر فقط إذا كان isMaintenance = false) ---
  return (
    <div className="p-8 bg-gray-950 text-white min-h-screen flex flex-col items-center">
       {/* الكود الأصلي الخاص بك هنا */}
       <div className="bg-gray-900 border border-blue-500 p-8 rounded-xl w-full max-w-lg shadow-2xl">
        <h1 className="text-2xl font-bold mb-6 text-blue-400 text-center">التحميل السريع من يوتيوب</h1>
        <input 
          className="w-full p-3 bg-gray-800 border border-gray-700 rounded mb-4 focus:border-blue-500 outline-none"
          placeholder="ضع رابط يوتيوب هنا..."
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
        />
        <button 
          onClick={handleDownload} 
          disabled={progress > 0 && progress < 100}
          className={`w-full text-white font-bold py-3 rounded transition-all ${progress > 0 && progress < 100 ? 'bg-gray-700 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500'}`}
        >
          {progress > 0 && progress < 100 ? 'جاري المعالجة...' : 'تحميل فوري'}
        </button>
        {progress > 0 && (
          <div className="w-full bg-gray-700 h-2 mt-6 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full transition-all" style={{ width: `${progress}%` }}></div>
          </div>
        )}
        {status && <p className="mt-4 text-sm text-center text-gray-400">{status}</p>}
        
        <div className="mt-8 pt-4 border-t border-gray-800">
          <p className="text-[10px] text-gray-500 text-center leading-relaxed">
            باستخدامك لهذه الأداة، أنت توافق على <a href="/TERMS_OF_USE.md" className="text-blue-500 hover:underline">شروط الاستخدام</a>. 
            يُمنع استخدام الأداة لتحميل محتوى محمي بحقوق النشر دون إذن. نحن لا نستضيف أي محتوى على خوادمنا.
          </p>
        </div>
      </div>
    </div>
  );
};

export default YouTubeDownloader;
