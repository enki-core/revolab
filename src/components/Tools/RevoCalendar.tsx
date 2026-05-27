import React, { useState, useCallback, useEffect } from 'react';
import { Plus, Trash2, ChevronRight, ChevronLeft, RotateCcw, ArrowRightLeft, Calendar as CalendarIcon, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import moment from 'moment-hijri';

moment.locale('ar-SA');

interface Event {
  id: number;
  name: string;
  gregorianDate: string;
  hijriDate: string;
}

// --- مكون الحقول المنفصل (المحول) ---
const DateInputGroup = ({ values, onChange, label, accentColor, isHijri }: any) => {
  const getMonthName = () => {
    const { day, month, year } = values;
    if (!day || !month || !year) return "أكمل التاريخ...";
    const format = isHijri ? 'iYYYY/iM/iD' : 'YYYY/M/D';
    const outputFormat = isHijri ? 'iMMMM' : 'MMMM';
    const m = moment(`${year}/${month}/${day}`, format);
    return m.isValid() ? m.format(outputFormat) : "تاريخ غير صحيح";
  };

  return (
    <div className="space-y-3 w-full group">
      <label className="text-[10px] font-black uppercase tracking-widest mr-2 flex items-center gap-2 opacity-70" style={{ color: accentColor }}>
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} /> {label}
      </label>
      <div className="grid grid-cols-3 gap-2">
        {['day', 'month', 'year'].map((field) => (
          <div key={field} className="space-y-1">
            <input 
              type="text" inputMode="numeric" value={values[field]}
              onChange={(e) => onChange(field, e.target.value.replace(/[^0-9]/g, ''))}
              className="w-full bg-[#1A1A25] border border-[#2A2A3A] rounded-xl py-4 text-white text-center font-mono text-lg outline-none focus:border-current"
              style={{ color: accentColor }} placeholder="-"
            />
          </div>
        ))}
      </div>
      <p className="text-center text-[11px] font-bold italic" style={{ color: accentColor }}>{getMonthName()}</p>
    </div>
  );
};

export default function RevoCalendar() {
  const [activeTab, setActiveTab] = useState<'convert' | 'today' | 'events'>('today');
  const [adjustment, setAdjustment] = useState(0);

  // --- حالات المحول ---
  const [gregInput, setGregInput] = useState({ day: moment().date().toString(), month: (moment().month() + 1).toString(), year: moment().year().toString() });
  const [hijriInput, setHijriInput] = useState({ day: moment().iDate().toString(), month: (moment().iMonth() + 1).toString(), year: moment().iYear().toString() });

  // --- حالات المناسبات ---
  const [events, setEvents] = useState<Event[]>(() => {
    const saved = localStorage.getItem('revo_calendar_events');
    return saved ? JSON.parse(saved) : [];
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [step, setStep] = useState(1);
  const [newEvent, setNewEvent] = useState({ name: '', date: moment().format('YYYY-MM-DD') });

  const updateFromGreg = useCallback((field: string, value: string) => {
    setGregInput(prev => {
      const u = { ...prev, [field]: value };
      if (value && u.day && u.month && u.year) {
        const m = moment(`${u.year}/${u.month}/${u.day}`, 'YYYY/M/D');
        if (m.isValid()) setHijriInput({ day: m.iDate().toString(), month: (m.iMonth() + 1).toString(), year: m.iYear().toString() });
      }
      return u;
    });
  }, []);

  const updateFromHijri = useCallback((field: string, value: string) => {
    setHijriInput(prev => {
      const u = { ...prev, [field]: value };
      if (value && u.day && u.month && u.year) {
        const m = moment(`${u.year}/${u.month}/${u.day}`, 'iYYYY/iM/iD');
        if (m.isValid()) setGregInput({ day: m.date().toString(), month: (m.month() + 1).toString(), year: m.year().toString() });
      }
      return u;
    });
  }, []);

  useEffect(() => {
    localStorage.setItem('revo_calendar_events', JSON.stringify(events));
  }, [events]);

  const saveEvent = () => {
    const m = moment(newEvent.date);
    const event: Event = {
      id: Date.now(),
      name: newEvent.name,
      gregorianDate: m.format('LL'),
      hijriDate: m.format('iDD iMMMM iYYYY هـ')
    };
    setEvents([event, ...events]);
    setNewEvent({ name: '', date: moment().format('YYYY-MM-DD') });
    setStep(1);
    setShowAddForm(false);
  };

  const currentStatus = moment().add(adjustment, 'days');

  return (
    <div className="flex flex-col space-y-4 p-2 max-w-md mx-auto" dir="rtl">
      {/* التبويبات */}
      <div className="flex gap-1 p-1 bg-[#1A1A25] rounded-xl border border-[#2A2A3A]">
        {['today', 'convert', 'events'].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab as any)} 
            className={`flex-1 py-2 rounded-lg text-[10px] font-bold transition-all ${activeTab === tab ? 'bg-[#6C63FF] text-white' : 'text-[#55556A]'}`}>
            {tab === 'today' ? 'تاريخ اليوم' : tab === 'convert' ? 'المحول' : 'المناسبات'}
          </button>
        ))}
      </div>

      <div className="bg-[#0A0A0F] rounded-2xl border border-[#2A2A3A] min-h-[420px] p-6 flex flex-col items-center justify-center relative overflow-hidden">
        <AnimatePresence mode="wait">
          
          {/* قسم تاريخ اليوم */}
          {activeTab === 'today' && (
            <motion.div key="today" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center w-full space-y-8">
               <div className="p-8 bg-[#1A1A25] rounded-[2rem] border border-[#10B981]/20 shadow-2xl relative">
                <h2 className="text-4xl font-black text-white mb-2">{currentStatus.iDate()} {currentStatus.format('iMMMM')}</h2>
                <p className="text-[#10B981] text-sm font-mono mb-8 tracking-widest">شهر {currentStatus.iMonth() + 1} • {currentStatus.iYear()} هـ</p>
                <div className="flex items-center justify-between gap-2 border-t border-white/5 pt-6">
                  <button onClick={() => setAdjustment(prev => prev - 1)} className="p-4 bg-white/5 rounded-2xl text-gray-400 hover:text-white" title="تعديل التقويم (يوم للخلف)">
                    <ChevronRight size={20}/>
                  </button>
                  <button onClick={() => setAdjustment(0)} className="flex-1 py-3 bg-[#6C63FF]/10 rounded-2xl text-[#6C63FF] text-[10px] font-black">
                    <RotateCcw size={12} className="inline ml-1" /> ضبط الرؤية (0)
                  </button>
                  <button onClick={() => setAdjustment(prev => prev + 1)} className="p-4 bg-white/5 rounded-2xl text-gray-400 hover:bg-[#6C63FF] hover:text-white transition-all" title="تعديل التقويم (يوم للأمام)">
                    <ChevronLeft size={20}/>
                  </button>
                </div>
              </div>
              <p className="text-white font-black text-xl">{currentStatus.format('LL')}</p>
            </motion.div>
          )}

          {/* قسم المحول الذكي */}
          {activeTab === 'convert' && (
            <motion.div key="convert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full space-y-8">
              <DateInputGroup label="التاريخ الميلادي" values={gregInput} onChange={updateFromGreg} accentColor="#10B981" isHijri={false} />
              <div className="flex justify-center opacity-10"><ArrowRightLeft size={20} className="text-white rotate-90" /></div>
              <DateInputGroup label="التاريخ الهجري" values={hijriInput} onChange={updateFromHijri} accentColor="#6C63FF" isHijri={true} />
            </motion.div>
          )}

          {/* قسم المناسبات النهائي */}
          {activeTab === 'events' && (
            <motion.div key="events" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full h-full flex flex-col">
              {!showAddForm ? (
                <div className="w-full space-y-4">
                  <div className="max-h-[280px] overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                    {events.length === 0 ? (
                      <div className="py-20 text-center opacity-20">
                        <CalendarIcon size={48} className="mx-auto mb-2 text-white" />
                        <p className="text-[10px] font-bold">لا يوجد مناسبات محفوظة</p>
                      </div>
                    ) : (
                      events.map(ev => (
                        <div key={ev.id} className="bg-[#1A1A25] p-4 rounded-2xl border border-white/5 flex justify-between items-center group">
                          <div className="text-right">
                            <h4 className="text-white font-bold text-sm mb-1">{ev.name}</h4>
                            <p className="text-[9px] text-[#10B981] font-mono">{ev.hijriDate}</p>
                            <p className="text-[9px] text-gray-500 font-mono">{ev.gregorianDate}</p>
                          </div>
                          <button onClick={() => setEvents(events.filter(e => e.id !== ev.id))} className="text-red-500/30 hover:text-red-500 p-2"><Trash2 size={16}/></button>
                        </div>
                      ))
                    )}
                  </div>
                  <button onClick={() => { setShowAddForm(true); setStep(1); }} className="w-full py-4 bg-[#6C63FF] text-white rounded-2xl font-black shadow-lg flex items-center justify-center gap-2">
                    <Plus size={20} /> إضافة مناسبة جديدة
                  </button>
                </div>
              ) : (
                <div className="w-full space-y-8 py-4">
                  {step === 1 ? (
                    <motion.div initial={{ x: 20 }} animate={{ x: 0 }} className="space-y-4 text-center">
                      <p className="text-white font-black">وش اسم المناسبة؟</p>
                      <input type="text" value={newEvent.name} onChange={(e) => setNewEvent({...newEvent, name: e.target.value})} 
                        className="w-full bg-[#1A1A25] border border-[#2A2A3A] rounded-2xl p-4 text-white text-center outline-none focus:border-[#6C63FF]" placeholder="مثلاً: يوم ميلادي.." />
                      <button onClick={() => newEvent.name && setStep(2)} className="w-full py-4 bg-[#6C63FF] text-white rounded-2xl font-black">التالي</button>
                    </motion.div>
                  ) : (
                    <motion.div initial={{ x: 20 }} animate={{ x: 0 }} className="space-y-4 text-center">
                      <p className="text-white font-black">متى تاريخ الحدوث؟</p>
                      <input type="date" value={newEvent.date} onChange={(e) => setNewEvent({...newEvent, date: e.target.value})} 
                        className="w-full bg-[#1A1A25] border border-[#2A2A3A] rounded-2xl p-4 text-white text-center outline-none focus:border-[#10B981]" />
                      <div className="flex gap-2">
                        <button onClick={saveEvent} className="flex-1 py-4 bg-[#10B981] text-black rounded-2xl font-black flex items-center justify-center gap-2"><Check size={18}/> حفظ</button>
                        <button onClick={() => setStep(1)} className="px-6 py-4 bg-white/5 text-gray-400 rounded-2xl">رجوع</button>
                      </div>
                    </motion.div>
                  )}
                  <button onClick={() => setShowAddForm(false)} className="w-full text-[10px] text-gray-600 font-bold uppercase">إلغاء العملية</button>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
