import React, { useState } from 'react';
import { 
  User, CheckCircle, Lock, Unlock, Heart, Users, 
  Globe, Languages, Loader2, Search, AlertCircle, MapPin, Calendar
} from 'lucide-react';

// --- دوال التحليل الصارمة ---

const detectLocation = (userRegion: string, userLanguage: string) => {
  const countryMap: Record<string, {name: string, flag: string}> = {
    'SA': { name: 'السعودية', flag: '🇸🇦' },
    'IQ': { name: 'العراق', flag: '🇮🇶' },
    'EG': { name: 'مصر', flag: '🇪🇬' },
    'AE': { name: 'الإمارات', flag: '🇦🇪' },
    'KW': { name: 'الكويت', flag: '🇰🇼' },
    'QA': { name: 'قطر', flag: '🇶🇦' },
    'JO': { name: 'الأردن', flag: '🇯🇴' },
    'MA': { name: 'المغرب', flag: '🇲🇦' },
    'DZ': { name: 'الجزائر', flag: '🇩🇿' },
    'TR': { name: 'تركيا', flag: '🇹🇷' },
    'US': { name: 'أمريكا', flag: '🇺🇸' },
  };

  const region = userRegion?.toUpperCase();
  if (region && countryMap[region]) return `${countryMap[region].flag} ${countryMap[region].name}`;

  const langPart = userLanguage?.split('-')[1]?.toUpperCase();
  if (langPart && countryMap[langPart]) return `${countryMap[langPart].flag} ${countryMap[langPart].name}`;

  return "🌍 دولي / غير محدد";
};

// التصحيح الرياضي لاستخراج التاريخ من ID تيك توك
const estimateJoinDate = (uid: string) => {
  try {
    if (!uid || uid === "0") return "غير متوفر";
    
    // تحويل الـ ID إلى BigInt ثم إزاحة 32 بت لليمين للحصول على الطابع الزمني
    const idBigInt = BigInt(uid);
    const timestamp = Number(idBigInt >> 32n); 
    
    // تيك توك يستخدم Epoch يبدأ من ثواني محددة، المعادلة الصحيحة هي ضرب الناتج مباشرة
    // إذا كان الناتج أقل من سنة 2015 فهذا يعني وجود خطأ في الـ ID
    const date = new Date(timestamp * 1000);
    
    if (date.getFullYear() < 2014) return "حساب قديم جداً";
    
    return date.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' });
  } catch (e) {
    return "غير متوفر";
  }
};

const formatCompact = (num: number) => {
  return Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(num || 0);
};

const TikTokUserProfile = () => {
  const [userId, setUserId] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const scrapeTikTok = async () => {
    if (!userId) return;
    const cleanUser = userId.replace('@', '').trim();
    setLoading(true);
    setError('');

    const targetUrl = `https://www.tiktok.com/@${cleanUser}`;
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`;

    try {
      const response = await fetch(proxyUrl);
      const html = await response.text();
      
      const jsonRegex = /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application\/json">([^<]+)<\/script>/;
      const match = html.match(jsonRegex);

      if (match && match[1]) {
        const fullData = JSON.parse(match[1]);
        const userDetail = fullData.__DEFAULT_SCOPE__?.['webapp.user-detail']?.userInfo;

        if (userDetail) {
          const { user, stats } = userDetail;
          setData({
            username: user.uniqueId,
            nickname: user.nickname,
            avatar: user.avatarMedium,
            bio: user.signature || "لا توجد سيرة ذاتية",
            location: detectLocation(user.region, userDetail.language || user.language),
            language: (userDetail.language || user.language || "AR").toUpperCase(),
            isVerified: user.verified,
            isPrivate: user.privateAccount,
            joinDate: estimateJoinDate(user.id), // هنا نمرر الـ user.id الرقمي
            followers: formatCompact(stats.followerCount),
            following: formatCompact(stats.followingCount),
            hearts: formatCompact(stats.heartCount),
          });
        } else {
          setError("الحساب غير موجود أو خاص.");
        }
      } else {
        setError("تيك توك يرفض الاتصال. انتظر قليلاً.");
      }
    } catch (err) {
      setError("خطأ في الاتصال بالشبكة.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full text-white rtl p-1" dir="rtl">
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <input 
            type="text" 
            placeholder="يوزر الحساب..."
            className="w-full bg-white/5 border border-white/10 p-3 rounded-xl outline-none focus:border-pink-500 transition-all pr-10 text-[11px]"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />
          <User className="absolute right-3 top-3.5 text-gray-500 w-4 h-4" />
        </div>
        <button onClick={scrapeTikTok} disabled={loading} className="bg-pink-600 hover:bg-pink-700 px-4 rounded-xl font-bold transition-all disabled:opacity-50 text-[10px]">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "فحص"}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/20 p-2 rounded-lg text-red-400 text-[9px] mb-4 text-center">{error}</div>}

      {data && (
        <div className="animate-in fade-in zoom-in duration-500">
          <div className="bg-white/5 p-4 rounded-[2rem] border border-white/5 mb-4 text-center">
            <div className="relative w-16 h-16 mx-auto mb-2">
              <img src={data.avatar} className="w-full h-full rounded-full border-2 border-pink-500/20 object-cover" />
              {data.isVerified && <CheckCircle className="absolute bottom-0 right-0 text-blue-400 bg-slate-950 rounded-full w-4 h-4" />}
            </div>
            <h3 className="text-sm font-black">{data.nickname}</h3>
            <p className="text-gray-500 text-[9px] mb-3 tracking-tighter">@{data.username}</p>
            <div className="grid grid-cols-3 gap-1 py-2 bg-white/5 rounded-2xl border border-white/5 mb-3">
              <StatItem label="متابع" val={data.followers} color="text-pink-500" />
              <StatItem label="يتابع" val={data.following} color="text-blue-400" />
              <StatItem label="إعجاب" val={data.hearts} color="text-red-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <InfoTile icon={<MapPin className="text-red-400 w-3 h-3"/>} label="موقع الحساب" value={data.location} />
            <InfoTile icon={<Languages className="text-blue-400 w-3 h-3"/>} label="اللغة" value={data.language} />
            <InfoTile icon={<Calendar className="text-emerald-400 w-3 h-3"/>} label="تاريخ الإنشاء" value={data.joinDate} />
            <InfoTile icon={data.isPrivate ? <Lock className="text-orange-400 w-3 h-3"/> : <Unlock className="text-emerald-400 w-3 h-3"/>} label="الحساب" value={data.isPrivate ? "خاص" : "عام"} />
          </div>
        </div>
      )}
    </div>
  );
};

const StatItem = ({ label, val, color }: any) => (
  <div className="text-center"><div className={`text-xs font-black ${color}`}>{val}</div><div className="text-[7px] text-gray-500 uppercase">{label}</div></div>
);

const InfoTile = ({ icon, label, value }: any) => (
  <div className="bg-white/5 p-2 rounded-xl border border-white/5 flex flex-col items-center justify-center text-center overflow-hidden">
    <div className="flex items-center gap-1 text-[7px] text-gray-500 uppercase mb-1 font-bold">{icon} {label}</div>
    <div className="text-[9px] font-black text-white truncate w-full">{value}</div>
  </div>
);

export default TikTokUserProfile;
