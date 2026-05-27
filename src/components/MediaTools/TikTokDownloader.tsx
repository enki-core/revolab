import React, { useState, useEffect } from 'react';
import { Download, Link as LinkIcon, Film, AlertCircle, Loader2, Music, Video, ShieldCheck, Search } from 'lucide-react';

const TikTokDownloader: React.FC = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [videoData, setVideoData] = useState<any>(null);

  // اكتشاف حجم الشاشة لتحديد وضع الهاتف
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const triggerVibrate = () => {
    if (navigator.vibrate) navigator.vibrate(15);
  };

  // دالة محاكاة التقدم (3 ثوانٍ)
  const simulateProgress = () => {
    return new Promise((resolve) => {
      setDownloading(true);
      setProgress(0);
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            resolve(true);
            return 100;
          }
          return prev + 5; // يزيد بمقدار 5 كل 150 ملي ثانية (المجموع 3 ثوانٍ)
        });
      }, 150);
    });
  };

  const fetchVideoInfo = async () => {
    if (!url || !url.includes('tiktok.com')) {
      setError('يرجى إدخال رابط تيك توك صحيح');
      return;
    }
    setLoading(true);
    setError('');
    setVideoData(null);
    try {
      const response = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`);
      const data = await response.json();
      if (data.code === 0 && data.data) {
        setVideoData(data.data);
      } else {
        setError('تعذر جلب بيانات الفيديو.');
      }
    } catch (err) {
      setError('خطأ في الاتصال بالخادم.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (type: 'no_wm' | 'wm' | 'audio') => {
    await simulateProgress(); // تشغيل محاكاة الـ 3 ثوانٍ
    
    try {
      if (type === 'wm') {
        // محرك Cobalt يزيل العلامة المائية دائماً، لذا نستخدم الرابط المباشر للعلامة كاستثناء
        window.open(videoData.wmplay, '_blank');
        return;
      }

      // استخدام محرك Cobalt (نفس المستخدم في أداة يوتيوب) للتحميل الصامت المباشر
      const response = await fetch('https://api.cobalt.tools/api/json', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          url: url, // الرابط الأصلي
          isAudioOnly: type === 'audio',
          filenamePattern: 'basic'
        })
      });

      if (!response.ok) throw new Error('Cobalt API failed');
      const data = await response.json();
      
      if (data && data.url) {
        // روابط Cobalt تجبر المتصفح على التحميل المباشر فوراً إلى مجلد التنزيلات
        // دون فتح نوافذ جديدة، ودون استهلاك رامات الجهاز للتحويل
        window.location.href = data.url;
      } else {
        throw new Error('No URL from Cobalt');
      }
    } catch (e) {
      // الخطة البديلة في حال تعطل محرك Cobalt
      const fallbackUrl = type === 'audio' ? videoData.music : videoData.play;
      window.open(fallbackUrl, '_blank');
    } finally {
      setTimeout(() => setDownloading(false), 500); // إخفاء الشريط بعد انتهاء التحميل
    }
  };

  // --- واجهة الهاتف المخصصة (Mobile UI) ---
  if (isMobile) {
    return (
      <div className="flex flex-col gap-5 w-full font-sans pb-10" dir="rtl">
        
        {/* رأس الأداة */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#fe2c55]/10 rounded-2xl border border-[#fe2c55]/20 text-[#fe2c55] shadow-inner">
            <Film size={24} />
          </div>
          <div>
            <h2 className="text-white font-black text-lg">تحميل تيك توك</h2>
            <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">بدون علامة مائية</p>
          </div>
        </div>

        {/* الإدخال وزر الفحص */}
        <div className="flex flex-col gap-3">
          <div className="relative group">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="إلصق رابط الفيديو هنا..."
              className="w-full bg-white/5 border border-white/10 text-white rounded-2xl py-4 pr-12 pl-4 focus:border-[#25f4ee]/50 outline-none transition-all text-left text-xs shadow-inner"
              style={{ direction: 'ltr' }}
            />
            <LinkIcon className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#25f4ee] w-5 h-5 transition-colors" />
          </div>

          <button
            onClick={() => { triggerVibrate(); fetchVideoInfo(); }}
            disabled={loading || downloading || !url}
            className="w-full bg-[#fe2c55] text-white font-black py-4 rounded-2xl hover:bg-[#fe2c55]/80 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#fe2c55]/20 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            فحص الرابط
          </button>
        </div>

        {error && (
          <div className="flex items-center justify-center gap-2 text-red-400 bg-red-400/10 p-3 rounded-xl text-[10px] border border-red-400/20 font-bold text-center">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* النتائج وشريط التقدم */}
        {downloading && (
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-3 shadow-inner">
            <div className="flex justify-between text-[10px] font-bold text-[#25f4ee]">
              <span>جاري التجهيز للتحميل...</span>
              <span className="font-mono">{progress}%</span>
            </div>
            <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden">
              <div className="bg-gradient-to-r from-[#fe2c55] to-[#25f4ee] h-full transition-all duration-150 ease-out shadow-[0_0_10px_#25f4ee]" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}

        {videoData && !downloading && (
          <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-4">
            {/* بطاقة الفيديو */}
            <div className="relative w-full aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
              <img src={videoData.cover} alt="Cover" className="w-full h-full object-cover opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/40 to-transparent flex flex-col justify-end p-4">
                <p className="text-white text-sm font-black truncate drop-shadow-md">@{videoData.author.nickname}</p>
                <p className="text-gray-300 text-[10px] line-clamp-2 mt-1 drop-shadow-md">{videoData.title || 'TikTok Video'}</p>
              </div>
            </div>

            {/* أزرار التحميل */}
            <div className="grid grid-cols-2 gap-2 mt-1">
              <button onClick={() => { triggerVibrate(); handleAction('no_wm'); }} className="col-span-2 flex items-center justify-between bg-[#25f4ee]/10 border border-[#25f4ee]/30 text-[#25f4ee] p-4 rounded-2xl active:scale-95 transition-all shadow-inner">
                <div className="flex items-center gap-3"><Video size={18} /><span className="font-bold text-xs tracking-wide">تحميل (بدون علامة مائية)</span></div>
                <Download size={18} />
              </button>
              <button onClick={() => { triggerVibrate(); handleAction('wm'); }} className="flex items-center justify-between bg-white/5 border border-white/10 text-white p-3.5 rounded-2xl active:scale-95 transition-all hover:bg-white/10">
                <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-gray-400" /><span className="font-bold text-[10px]">فيديو بالعلامة</span></div>
                <Download size={14} className="text-gray-400" />
              </button>
              <button onClick={() => { triggerVibrate(); handleAction('audio'); }} className="flex items-center justify-between bg-[#fe2c55]/10 border border-[#fe2c55]/20 text-[#fe2c55] p-3.5 rounded-2xl active:scale-95 transition-all hover:bg-[#fe2c55]/20">
                <div className="flex items-center gap-2"><Music size={16} /><span className="font-bold text-[10px]">استخراج MP3</span></div>
                <Download size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- واجهة الحاسوب الأصلية (Desktop UI) ---
  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 font-sans" dir="rtl">
      <div className="max-w-[500px] w-full bg-[#1e293b] rounded-[2.5rem] shadow-2xl border border-white/5 overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-br from-[#fe2c55] via-[#ff4d79] to-[#25f4ee] p-10 text-center relative">
          <div className="relative z-10 text-white">
            <div className="inline-flex p-4 bg-black/20 backdrop-blur-xl rounded-2xl mb-4 border border-white/10">
              <Film className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-black mb-1">محمل تيك توك</h1>
            <p className="text-white/80 text-xs font-medium uppercase tracking-widest">فيديو • صوت • بدون علامة</p>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Input Area */}
          <div className="space-y-3">
            <div className="relative group">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="إلصق رابط الفيديو هنا..."
                className="w-full bg-[#0f172a] border-2 border-gray-700/50 text-white rounded-2xl py-5 pr-14 pl-5 focus:border-[#fe2c55] outline-none transition-all text-left"
                style={{ direction: 'ltr' }}
              />
              <LinkIcon className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#fe2c55] w-6 h-6" />
            </div>

            <button
              onClick={fetchVideoInfo}
              disabled={loading || downloading}
              className="w-full bg-white text-black font-black py-4 rounded-2xl hover:bg-[#fe2c55] hover:text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
              فحص الرابط
            </button>
          </div>

          {/* Progress Section (محاكي التحميل) */}
          {downloading && (
            <div className="space-y-2 animate-in fade-in">
              <div className="flex justify-between text-xs font-bold text-white mb-1">
                <span>جاري معالجة الملف...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-[#fe2c55] to-[#25f4ee] h-full transition-all duration-150 ease-out"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 text-red-400 bg-red-400/10 p-4 rounded-xl text-sm border border-red-400/20 font-bold">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {/* Results Area */}
          {videoData && !downloading && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-4 bg-[#0f172a] p-3 rounded-2xl border border-white/5">
                <img src={videoData.cover} alt="Cover" className="w-16 h-16 rounded-lg object-cover shadow-lg" />
                <div className="overflow-hidden">
                  <p className="text-white text-sm font-bold truncate">@{videoData.author.nickname}</p>
                  <p className="text-gray-500 text-xs truncate italic">{videoData.title || 'TikTok Video'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => handleAction('no_wm')}
                  className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all group"
                >
                  <div className="flex items-center gap-3"><Video className="w-5 h-5" /><span className="font-bold">فيديو بدون علامة</span></div>
                  <Download className="w-5 h-5 group-hover:bounce" />
                </button>

                <button
                  onClick={() => handleAction('wm')}
                  className="flex items-center justify-between bg-white/5 border border-white/10 text-white p-4 rounded-2xl hover:bg-white hover:text-black transition-all group"
                >
                  <div className="flex items-center gap-3"><ShieldCheck className="w-5 h-5" /><span className="font-bold">فيديو بالعلامة الأصلية</span></div>
                  <Download className="w-5 h-5" />
                </button>

                <button
                  onClick={() => handleAction('audio')}
                  className="flex items-center justify-between bg-[#25f4ee]/10 border border-[#25f4ee]/20 text-[#25f4ee] p-4 rounded-2xl hover:bg-[#25f4ee] hover:text-black transition-all group"
                >
                  <div className="flex items-center gap-3"><Music className="w-5 h-5" /><span className="font-bold">تحميل الصوت MP3</span></div>
                  <Download className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TikTokDownloader;
