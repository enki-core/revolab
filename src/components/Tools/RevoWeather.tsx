import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Cloud, Sun, CloudRain, Wind, Search, MapPin, 
  CloudLightning, Zap, Loader2, 
  Sunrise, Sunset, Calendar, Navigation
} from 'lucide-react';
import axios from 'axios';

export default function WeatherLab() {
  const [city, setCity] = useState('Baghdad');
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // دالة تحويل أكواد الطقس العالمية إلى أيقونات ووصف عربي
  const interpretWeather = (code: number) => {
    if (code === 0) return { desc: "صافي تماماً", icon: <Sun className="text-amber-400 animate-spin-slow" size={48} /> };
    if (code <= 3) return { desc: "غائم جزئياً", icon: <Cloud className="text-gray-400 animate-float" size={48} /> };
    if (code <= 48) return { desc: "ضبابي", icon: <Cloud className="text-gray-500" size={48} /> };
    if (code <= 67) return { desc: "أمطار خفيفة", icon: <CloudRain className="text-blue-400 animate-bounce" size={48} /> };
    if (code <= 82) return { desc: "أمطار غزيرة", icon: <CloudLightning className="text-blue-600 animate-pulse" size={48} /> };
    if (code <= 99) return { desc: "عواصف رعدية", icon: <Zap className="text-purple-500 animate-pulse" size={48} /> };
    return { desc: "غير مستقر", icon: <Cloud size={48} /> };
  };

  const fetchWeather = async () => {
    if (loading) return;
    if (!city) return;
    setLoading(true);
    setError(false);
    try {
      // 1. جلب الإحداثيات مجاناً عبر OpenStreetMap Geocoding
      const geoRes = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${city}`);
      if (geoRes.data.length === 0) throw new Error();
      
      const { lat, lon, display_name } = geoRes.data[0];
      const shortName = display_name.split(',')[0];

      // 2. جلب بيانات الطقس من Open-Meteo (مجاني 100% بدون API Key)
      const weatherRes = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`
      );

      const current = weatherRes.data.current_weather;
      const daily = weatherRes.data.daily;
      const info = interpretWeather(current.weathercode);

      setWeather({
        temp: Math.round(current.temperature),
        condition: info.desc,
        icon: info.icon,
        wind: current.windspeed,
        cityName: shortName,
        maxTemp: Math.round(daily.temperature_2m_max[0]),
        minTemp: Math.round(daily.temperature_2m_min[0]),
        sunrise: daily.sunrise[0].split('T')[1],
        sunset: daily.sunset[0].split('T')[1]
      });
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWeather(); }, []);

  return (
    <div className="flex flex-col gap-6 p-8 bg-[#08080C] rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden select-none" dir="rtl">
      
      {/* Header */}
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <Navigation size={20} className="rotate-45" />
          </div>
          <div>
            <h2 className="text-white font-black text-sm uppercase tracking-widest leading-none">Global Meteo</h2>
            <p className="text-[8px] text-gray-500 font-mono mt-1 italic uppercase tracking-widest">Free Satellite Access</p>
          </div>
        </div>
        <div className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-full">
           <span className="text-[9px] text-gray-400 font-black uppercase tracking-tighter font-mono italic">Ready to Sync</span>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative group">
        <input 
          type="text" 
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && fetchWeather()}
          placeholder="ابحث عن المدينة..."
          className="w-full bg-[#12121A] border border-white/10 rounded-[1.5rem] py-5 pr-6 pl-14 text-white text-xs outline-none focus:border-blue-500/30 transition-all font-bold" 
        />
        <button onClick={fetchWeather} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-500 transition-colors">
          {loading ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
        </button>
      </div>

      {/* Main Content */}
      <div className="min-h-[350px] flex items-center justify-center relative">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-4">
               <Zap size={50} className="text-blue-500 animate-pulse" />
               <p className="text-[10px] text-gray-600 font-mono uppercase tracking-[0.4em]">Intercepting Data...</p>
            </motion.div>
          ) : error ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4 text-red-500">
               <CloudLightning size={50} className="animate-bounce" />
               <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-center">تعذر الاتصال بالخادم<br/>تأكد من اسم المدينة والإنترنت</p>
            </motion.div>
          ) : weather && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full space-y-8">
              
              {/* Temp Display */}
              <div className="flex flex-col items-center py-6 relative">
                 <div className="mb-4 drop-shadow-[0_0_30px_rgba(59,130,246,0.3)] scale-125">{weather.icon}</div>
                 <div className="flex items-start">
                    <span className="text-8xl font-black text-white tracking-tighter leading-none">{weather.temp}</span>
                    <span className="text-3xl text-blue-500 font-black mt-2">°</span>
                 </div>
                 <p className="text-gray-400 text-sm font-black uppercase tracking-widest mt-4">{weather.condition}</p>
                 
                 <div className="absolute top-0 right-0 flex items-center gap-2 px-3 py-1 bg-white/5 rounded-xl border border-white/5">
                    <MapPin size={12} className="text-blue-500" />
                    <span className="text-[9px] font-black text-white uppercase">{weather.cityName}</span>
                 </div>
              </div>

              {/* Advanced Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 bg-white/[0.02] rounded-3xl border border-white/5 flex flex-col items-center gap-2">
                   <Wind size={18} className="text-blue-400" />
                   <span className="text-[8px] text-gray-600 uppercase font-black tracking-widest">Wind Speed</span>
                   <span className="text-white font-black text-xs font-mono">{weather.wind} km/h</span>
                </div>
                <div className="p-5 bg-white/[0.02] rounded-3xl border border-white/5 flex flex-col items-center gap-2">
                   <Calendar size={18} className="text-emerald-400" />
                   <span className="text-[8px] text-gray-600 uppercase font-black tracking-widest">High / Low</span>
                   <span className="text-white font-black text-xs font-mono">{weather.maxTemp}° / {weather.minTemp}°</span>
                </div>
                <div className="p-5 bg-white/[0.02] rounded-3xl border border-white/5 flex flex-col items-center gap-2">
                   <Sunrise size={18} className="text-amber-400" />
                   <span className="text-[8px] text-gray-600 uppercase font-black tracking-widest">Sunrise</span>
                   <span className="text-white font-black text-xs font-mono">{weather.sunrise}</span>
                </div>
                <div className="p-5 bg-white/[0.02] rounded-3xl border border-white/5 flex flex-col items-center gap-2">
                   <Sunset size={18} className="text-orange-400" />
                   <span className="text-[8px] text-gray-600 uppercase font-black tracking-widest">Sunset</span>
                   <span className="text-white font-black text-xs font-mono">{weather.sunset}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Details */}
      <div className="flex justify-center items-center opacity-20 pt-4 border-t border-white/5">
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.6em]">Revo Satellite Intelligence — Secure Link</p>
      </div>
    </div>
  );
}
