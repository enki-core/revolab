import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Play, Activity, Search, ShieldCheck, Link, Eye, Loader2, RefreshCw, CalendarDays, Timer } from 'lucide-react';
import axios from 'axios';

export default function TikTokVideoStats() {
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [isAutoRefreshing, setIsAutoRefreshing] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // عداد مباشر لتحديث الثواني
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // وظيفة جلب البيانات الحقيقية
  const fetchRealTimeStats = async (url: string) => {
    try {
      // استخدام API خارجي لجلب بيانات الفيديو (tikwm هو الأسرع حالياً)
      const response = await axios.get(`https://www.tikwm.com/api/?url=${url}`);
      const data = response.data.data;

      if (data) {
        setStats({
          cover: data.cover,
          author: data.author.nickname,
          views: data.play_count.toLocaleString(),
          likes: data.digg_count.toLocaleString(),
          comments: data.comment_count.toLocaleString(),
          shares: data.share_count.toLocaleString(),
          downloads: data.download_count.toLocaleString(),
          title: data.title,
          publishTimestamp: data.create_time
        });
      }
    } catch (error) {
      console.error("Error fetching TikTok stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const startAnalysis = () => {
    if (!videoUrl.includes('tiktok.com')) return;
    setLoading(true);
    setIsAutoRefreshing(true);
    fetchRealTimeStats(videoUrl);
  };

  // نظام التحديث التلقائي كل 5 ثواني
  useEffect(() => {
    if (isAutoRefreshing && videoUrl) {
      timerRef.current = setInterval(() => {
        fetchRealTimeStats(videoUrl);
        console.log("Stats Updated...");
      }, 5000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAutoRefreshing, videoUrl]);

  // حساب التاريخ الدقيق والوقت المتبقي ديناميكياً
  const getTimeData = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const exactDate = date.toLocaleString('ar-EG', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });

    const diff = Math.floor(now / 1000) - timestamp;
    if (diff <= 0) return { exactDate, relativeString: 'الآن' };

    const d = Math.floor(diff / 86400);
    const h = Math.floor((diff % 86400) / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;

    const parts = [];
    if (d > 0) parts.push(`${d} يوم`);
    if (h > 0) parts.push(`${h} ساعة`);
    if (m > 0) parts.push(`${m} دقيقة`);
    parts.push(`${s} ثانية`);

    return { exactDate, relativeString: `منذ ${parts.join(' و ')}` };
  };

  return (
    <div className="flex flex-col gap-5 p-5 bg-[#0D0D12] rounded-[2.5rem] border border-white/5 shadow-2xl font-sans" dir="rtl">
      
      {/* Header */}
      <div className="flex justify-between items-center px-1">
        <div>
          <h2 className="text-white font-black text-sm uppercase tracking-tighter italic">إحصائيات تيك توك المباشرة</h2>
          <p className="text-[9px] text-[#00f2ea] font-mono">محرك ريفو للوقت الفعلي الإصدار 2.0</p>
        </div>
        <div className="flex items-center gap-2">
           {isAutoRefreshing && <span className="text-[8px] text-[#ff0050] font-bold animate-pulse">تحديث مباشر</span>}
           <Activity size={18} className="text-[#00f2ea] animate-pulse" />
        </div>
      </div>

      {/* Input Section */}
      <div className="relative group">
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
          <Link size={14} />
        </div>
        <input 
          type="text" 
          placeholder="ضع رابط فيديو تيك توك هنا..." 
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          className="w-full bg-[#15151E] border border-white/10 rounded-2xl py-4 pr-10 pl-12 text-white text-[10px] outline-none focus:border-[#00f2ea]/40 transition-all shadow-inner" 
        />
        <button 
          onClick={startAnalysis}
          disabled={loading}
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-[#ff0050] text-white rounded-xl hover:bg-[#ff0050]/80 transition-colors"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
        </button>
      </div>

      {/* Stats Display */}
      <AnimatePresence>
        {stats && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3"
          >
            {/* Video Preview & Info */}
            <div className="p-3 bg-white/5 rounded-3xl border border-white/5 flex items-center gap-4">
              <div className="relative w-16 h-20 bg-black rounded-xl overflow-hidden border border-white/10">
                <img src={stats.cover} alt="preview" className="w-full h-full object-cover opacity-60" />
                <div className="absolute inset-0 flex items-center justify-center">
                   <Play size={16} className="text-white fill-current" />
                </div>
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-white font-black text-[10px] truncate">{stats.author}</p>
                <p className="text-gray-500 text-[9px] line-clamp-2 mt-1 leading-relaxed">{stats.title || "لا يوجد وصف"}</p>
                <div className="mt-2 flex items-center gap-1.5">
                   <RefreshCw size={10} className={`text-[#00f2ea] ${isAutoRefreshing ? 'animate-spin' : ''}`} />
                   <span className="text-[8px] text-gray-400 uppercase font-mono tracking-tighter">مزامنة نشطة</span>
                </div>
              </div>
            </div>

            {/* Time Stats (Responsive Design) */}
            <div className="flex flex-col md:flex-row gap-2 w-full">
               <div className="flex-1 flex items-center gap-3 p-3 bg-[#15151E] rounded-[1rem] border border-white/5 shadow-inner">
                 <CalendarDays size={20} className="text-yellow-500 shrink-0" />
                 <div className="overflow-hidden">
                   <p className="text-[8px] text-gray-500 font-bold mb-0.5 uppercase tracking-wider">تاريخ النشر الدقيق</p>
                   <p className="text-[10px] text-white font-black truncate">{getTimeData(stats.publishTimestamp).exactDate}</p>
                 </div>
               </div>
               <div className="flex-1 flex items-center gap-3 p-3 bg-[#15151E] rounded-[1rem] border border-white/5 shadow-inner">
                 <Timer size={20} className="text-[#00f2ea] shrink-0" />
                 <div className="overflow-hidden">
                   <p className="text-[8px] text-gray-500 font-bold mb-0.5 uppercase tracking-wider">الوقت المنقضي</p>
                   <p className="text-[10px] text-[#00f2ea] font-mono font-bold truncate" dir="rtl">{getTimeData(stats.publishTimestamp).relativeString}</p>
                 </div>
               </div>
            </div>

            {/* Main Counters Grid */}
            <div className="grid grid-cols-2 gap-2">
              <StatBox icon={<Eye size={14} className="text-[#00f2ea]" />} label="المشاهدات" value={stats.views} color="border-[#00f2ea]/20" />
              <StatBox icon={<Heart size={14} className="text-[#ff0050]" />} label="الإعجابات" value={stats.likes} color="border-[#ff0050]/20" />
              <StatBox icon={<MessageCircle size={14} className="text-yellow-500" />} label="التعليقات" value={stats.comments} color="border-yellow-500/20" />
              <StatBox icon={<Share2 size={14} className="text-blue-500" />} label="إكسبلور" value={stats.shares} color="border-blue-500/20" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!stats && !loading && (
        <div className="py-10 text-center opacity-20 flex flex-col items-center">
          <RefreshCw size={32} className="mb-2 text-white" />
          <p className="text-[8px] text-white font-mono uppercase tracking-[0.3em]">في انتظار الاتصال المباشر</p>
        </div>
      )}

      {/* Footer Branding */}
      <div className="mt-2 pt-4 border-t border-white/5 flex flex-col items-center gap-1">
        <p className="text-[7px] text-gray-600 font-mono tracking-[0.5em] uppercase italic text-center">متتبع مختبر ريفو المباشر</p>
      </div>
    </div>
  );
}

// مكون صغير للصناديق الإحصائية
function StatBox({ icon, label, value, color }: { icon: any, label: string, value: string, color: string }) {
  return (
    <div className={`p-4 bg-[#15151E] rounded-[1.5rem] border ${color} flex flex-col items-center gap-1 shadow-lg`}>
      {icon}
      <span className="text-white font-black text-sm font-mono tracking-tighter">{value}</span>
      <span className="text-gray-500 text-[8px] uppercase font-bold">{label}</span>
    </div>
  );
}
