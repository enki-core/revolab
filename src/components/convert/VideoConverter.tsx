import React from 'react';
import { AlertTriangle, Settings } from 'lucide-react';
// هذا الملف بالفعل في وضع الصيانة ولا يستخدم ffmpeg، لذا لا توجد تغييرات إضافية مطلوبة هنا.
export const VideoConverter = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-[#13131A]/50 rounded-[2rem] border border-dashed border-yellow-500/30 text-center min-h-[300px]" dir="rtl">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-yellow-500/20 blur-xl rounded-full"></div>
        <AlertTriangle className="w-16 h-16 text-yellow-500 relative z-10 animate-pulse" />
      </div>
      
      <h2 className="text-xl font-black text-white mb-2 tracking-wide">
        محول الفيديو تحت الصيانة ⚠️
      </h2>
      
      <p className="text-sm text-gray-400 mb-6 leading-relaxed max-w-sm">
        نقوم حالياً بترقية محرك معالجة الفيديو لدعم سرعات أعلى وصيغ أكثر توافقية. سيتم إتاحة الأداة قريباً!
      </p>

      <div className="flex items-center gap-3 px-5 py-2.5 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-yellow-500 text-xs font-bold">
        <Settings className="w-4 h-4 animate-spin" />
        <span>جاري تحديث الخوارزميات...</span>
      </div>
    </div>
  );
};

// تصدير افتراضي احتياطي لتجنب أي أخطاء استيراد مستقبلية
export default VideoConverter;
