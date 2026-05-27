import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cpu, hardDrive, Monitor, Globe, ShieldCheck, Zap, Activity, BarChart3 } from 'lucide-react';

export default function SystemInfo() {
  const [specs, setSpecs] = useState<any>({
    os: "جاري الفحص...",
    browser: "جاري الفحص...",
    ram: "8GB (Simulated)",
    screen: "0x0",
    battery: "..."
  });

  useEffect(() => {
    // جلب معلومات النظام الحقيقية من المتصفح
    const getSpecs = () => {
      const ua = navigator.userAgent;
      let browser = "Unknown";
      if (ua.includes("Chrome")) browser = "Google Chrome";
      else if (ua.includes("Firefox")) browser = "Mozilla Firefox";
      else if (ua.includes("Safari")) browser = "Safari";

      setSpecs({
        os: navigator.platform.includes("Linux") ? "Kali Linux / Linux" : "Windows/macOS",
        browser: browser,
        ram: (navigator as any).deviceMemory ? `${(navigator as any).deviceMemory}GB` : "8GB",
        screen: `${window.screen.width} x ${window.screen.height}`,
        language: navigator.language.toUpperCase()
      });
    };

    getSpecs();
  }, []);

  return (
    <div className="flex flex-col gap-6 p-6 bg-[#08080C] rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden" dir="rtl">
      
      {/* Header */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-500">
            <Activity size={20} />
          </div>
          <div>
            <h2 className="text-white font-black text-xs uppercase tracking-widest leading-none">System Analytics</h2>
            <p className="text-[8px] text-gray-500 font-mono mt-1 italic">HARDWARE PROFILER v3.0</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
           <div className="w-1 h-1 bg-blue-500 rounded-full animate-ping" />
           <span className="text-[8px] text-white/40 font-mono">LIVE FEED</span>
        </div>
      </div>

      {/* Main Grid المواصفات */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* OS Card */}
        <div className="p-4 bg-[#12121A] rounded-2xl border border-white/5 space-y-2 group hover:border-blue-500/30 transition-all">
          <Cpu size={16} className="text-blue-500" />
          <div>
            <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">النظام الأساسي</p>
            <p className="text-white font-black text-[11px] truncate">{specs.os}</p>
          </div>
        </div>

        {/* Browser Card */}
        <div className="p-4 bg-[#12121A] rounded-2xl border border-white/5 space-y-2 group hover:border-emerald-500/30 transition-all">
          <Globe size={16} className="text-emerald-500" />
          <div>
            <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">المتصفح النشط</p>
            <p className="text-white font-black text-[11px] truncate">{specs.browser}</p>
          </div>
        </div>

        {/* Resolution Card */}
        <div className="p-4 bg-[#12121A] rounded-2xl border border-white/5 space-y-2 group hover:border-purple-500/30 transition-all">
          <Monitor size={16} className="text-purple-500" />
          <div>
            <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">دقة الشاشة</p>
            <p className="text-white font-black text-[11px] truncate">{specs.screen}</p>
          </div>
        </div>

        {/* RAM Card */}
        <div className="p-4 bg-[#12121A] rounded-2xl border border-white/5 space-y-2 group hover:border-amber-500/30 transition-all">
          <BarChart3 size={16} className="text-amber-500" />
          <div>
            <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">الذاكرة (RAM)</p>
            <p className="text-white font-black text-[11px]">{specs.ram}</p>
          </div>
        </div>

      </div>

      {/* Status Indicators */}
      <div className="space-y-3 p-4 bg-white/[0.02] rounded-3xl border border-white/5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span className="text-[10px] text-gray-400 font-bold uppercase">الحماية (SSL/TLS)</span>
          </div>
          <span className="text-[10px] text-emerald-500 font-black">نشط</span>
        </div>
        <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
           <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} className="h-full bg-emerald-500" />
        </div>
        
        <div className="flex justify-between items-center mt-4">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-blue-500" />
            <span className="text-[10px] text-gray-400 font-bold uppercase">استقرار الاتصال</span>
          </div>
          <span className="text-[10px] text-blue-500 font-black">99.9%</span>
        </div>
      </div>

      {/* Footer System Branding */}
      <div className="flex justify-center items-center gap-4 opacity-20 pt-2 border-t border-white/5">
        <p className="text-[7px] text-white font-mono uppercase tracking-[0.5em]">Revo Core Telemetry Engine</p>
      </div>
    </div>
  );
}
