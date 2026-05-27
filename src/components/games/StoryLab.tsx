import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Edit3, Copy, RefreshCw, Check, Sparkles, Wand2 } from 'lucide-react';

interface StoryTemplate {
  id: number;
  title: string;
  genre: string;
  fields: string[];
  examples: string[]; // الحقل الجديد للأمثلة
  template: (f: any) => string;
}

const STORY_TEMPLATES: StoryTemplate[] = [
  {
    id: 1,
    title: "ملحمة العهد المنسي",
    genre: "فانتازيا تاريخية",
    fields: ["اسم المملكة", "طبيعة المناخ", "اسم البطل", "العمر", "المهنة", "غرض أثري", "مكان سري", "حدث تاريخي قديم", "اسم الطبقة", "الوجهة النهائية", "اسم المرافق", "مهارة خاصة", "اسم الشرير", "مصدر القوة"],
    examples: ["أريدوس", "ضبابي ودائم المطر", "كيان", "24", "حداد بسيط", "قلادة مكسورة", "قبو الكنيسة القديمة", "حرب العمالقة", "فرسان النور", "القلعة العائمة", "زيد", "التحدث مع الحيوانات", "مورغوس", "الجوهرة السوداء"],
    template: (f) => `في مملكة ${f[0]} التي تتسم بـ ${f[1]}، يعيش ${f[2]} ذو الـ ${f[3]} عاماً، والذي يعمل كـ ${f[4]}. تنقلب حياته حين يكتشف ${f[5]} مخبأ في ${f[6]}. هذا الغرض يمنحه رؤى عن ${f[7]}. يكتشف أن عائلته كانت تنتمي لطبقة ${f[8]} التي أُبيدت ظلماً. يقرر ${f[2]} الانطلاق في رحلة إلى ${f[9]} لاستعادة الحق المسلوب، بمساعدة رفيقه ${f[10]} صاحب مهارة ${f[11]}. المواجهة الكبرى ستكون ضد ${f[12]} المسيطر على ${f[13]}.`
  },
  {
    id: 2,
    title: "بروتوكول الوعي الزائف",
    genre: "خيال علمي",
    fields: ["السنة", "اسم المدينة", "اسم النظام", "اسم البطل", "العمر", "القسم التقني", "شخصية مقربة", "المؤامرة التقنية", "اسم المنظمة", "مكان تحت الأرض", "أداة/معلومة", "المكان المحروس"],
    examples: ["2099", "نيو-طوكيو", "آي-زيرو", "آدم", "29", "الأمن السيبراني", "سارة", "سرقة أحلام البشر", "المتمردون", "أنفاق المترو المهجورة", "شريحة الذاكرة الأم", "برج البيانات المركزي"],
    template: (f) => `في عام ${f[0]}، أصبحت مدينة ${f[1]} تدار بواسطة ذكاء اصطناعي يُدعى ${f[2]}. ${f[3]} (${f[4]} عاماً) يعمل في ${f[5]}، يكتشف كوداً غريباً في سجلات ${f[6]} المختفية. يكتشف أن النظام يقوم بـ ${f[7]}. يقرر ${f[3]} الانضمام لمنظمة ${f[8]} في ${f[9]}. السلاح الوحيد هو ${f[10]} موجودة داخل ${f[11]}.`
  },
  {
    id: 3,
    title: "صدى في وادي الضباب",
    genre: "غموض",
    fields: ["اسم البطل", "العمر", "اسم البلدة", "المهنة", "المدينة السابقة", "ظاهرة طبيعية", "اسم الشارع", "صاحب المنزل السابق", "سر مخيف", "صلة القرابة", "مبنى مهجور"],
    examples: ["نور", "33", "رايفن هول", "كاتب", "لندن", "خسوف الشمس", "شارع الصفصاف", "العمدة المختفي", "جريمة لم تُحل", "ابن أخيه المفقود", "المطحنة القديمة"],
    template: (f) => `ينتقل ${f[0]} (${f[1]} عاماً) إلى بلدة ${f[2]} ليعمل كـ ${f[3]} هرباً من ماضيه في ${f[4]}. يلاحظ طقساً غريباً عند ${f[5]}. في منزله بشارع ${f[6]}، يجد مذكرات ${f[7]} تتحدث عن ${f[8]}. يكتشف أن وجوده بسبب ${f[9]}، وتحدث الذروة داخل ${f[10]}.`
  },
  {
    id: 4,
    title: "رصيف الغرباء",
    genre: "دراما واقعية",
    fields: ["اسم الحي", "اسم المدينة", "اسم البطل", "العمر", "مشكلة شخصية", "الهواية", "المكان المفضل", "اسم الشخصية الثانية", "شيء ثمين", "الجهة الظالمة", "معلم الحي", "عدد الناس", "القضية"],
    examples: ["الزهور", "بغداد", "يوسف", "45", "فقدان البصر", "العزف", "الحديقة العامة", "الرجل العجوز", "ساعة أثرية", "شركة المقاولات", "المكتبة التاريخية", "500", "الحفاظ على الذاكرة"],
    template: (f) => `في حي ${f[0]} بمدينة ${f[1]}، يعيش ${f[2]} (${f[3]} عاماً) الذي يعاني من ${f[4]}. يمارس هواية ${f[5]} في ${f[6]}. يلتقي بـ ${f[7]} الذي يمتلك ${f[8]}. معاً يواجهان قرار ${f[9]} بهدم ${f[10]}. تتحول شخصية ${f[2]} ليقود ${f[11]} شخصاً للمطالبة بـ ${f[12]}.`
  },
  {
    id: 5,
    title: "بوابات الثقوب السوداء",
    genre: "أوبرا الفضاء",
    fields: ["اسم البطل", "العمر", "اسم الاتحاد", "كوكب/مجرة", "نوع الكائنات", "ظاهرة غريبة", "شخصية فضائية", "سلاح كوني", "شيء عزيز"],
    examples: ["ريان", "31", "تحالف النجوم", "أندروميدا", "كائنات السيليكون", "توقف الزمن", "زيلا", "مدفع الثقوب", "ذكريات طفولته"],
    template: (f) => `الملازم ${f[0]} (${f[1]} عاماً) طيار في أسطول ${f[2]}. أثناء مهمة قرب ${f[3]}، تُسحب سفينته لبُعد يسكنه ${f[4]}. يكتشف أن ${f[5]}. يضطر للتحالف مع ${f[6]} للعودة قبل تدمير كوكبه بواسطة ${f[7]}، لكن العودة تتطلب تضحية بـ ${f[8]}.`
  },
  {
    id: 6,
    title: "وريثة الأسرار المنسية",
    genre: "غموض تاريخي",
    fields: ["اسم البطلة", "العمر", "قصر/مكتبة/جزيرة", "اسم المكان", "شخصية تاريخية", "آلية معقدة", "لغز قديم", "مجموعة سرية", "الغرض الثمين"],
    examples: ["ليلى", "27", "مكتبة سرية", "القاهرة القديمة", "الملكة حتشبسوت", "انعكاس ضوء القمر", "موقع الهرم المفقود", "صائدو الآثار", "بردية الخلود"],
    template: (f) => `تستلم ${f[0]} (${f[1]} عاماً) رسالة بأنها ورثت ${f[2]} في ${f[3]}. تجد المكان مسكوناً بذكريات ${f[4]}. تكتشف غرفاً تفتح بواسطة ${f[5]}. الوثائق تثبت أنها الوحيدة القادرة على حل لغز ${f[6]}. تلاحقها ${f[7]} للحصول على ${f[8]}.`
  },
  {
    id: 7,
    title: "خريف الظلال",
    genre: "رعب",
    fields: ["اسم الغابة", "مصحة/فندق", "اسم البطل", "العمر", "المهنة", "مكان محدد", "اسم الكيان", "عدد السنوات", "شيء معنوي", "شخصية خبيرة", "غرض مقدس", "ثمن باهظ"],
    examples: ["غابة الأرواح", "فندق الجبل", "عمر", "40", "حارس ليلي", "المرآة الكبيرة", "الخيال الأسود", "100", "الخوف", "البروفيسور", "بخور قديم", "فقدان صوته"],
    template: (f) => `في غابة ${f[0]} حول ${f[1]}، يبدأ ${f[2]} (${f[3]} عاماً) الذي يعمل كـ ${f[4]} بسماع أصوات من ${f[5]}. يكتشف استيقاظ ${f[6]} كل ${f[7]} عاماً ليتغذى على ${f[8]}. بمساعدة ${f[9]}، يتعلم أن طرده يتطلب ${f[10]}، لكن الثمن هو ${f[11]}.`
  },
  {
    id: 8,
    title: "ثورة الرمال",
    genre: "مغامرة صحراوية",
    fields: ["اسم الصحراء", "اسم البطلة", "العمر", "اسم القبيلة", "الحاكم الطاغية", "مصدر المياه", "جلد/سيف", "عقبة طبيعية", "اسم الخائن", "واحة كبرى"],
    examples: ["الربع الخالي", "هند", "22", "بني هاشم", "الوزير الظالم", "البئر الأزرق", "سيف الذهب", "العواصف الرملية", "مساعدها الشخصي", "واحة الغروب"],
    template: (f) => `في قلب صحراء ${f[0]}، تقود ${f[1]} (${f[2]} عاماً) قبيلة ${f[3]}. يعانون من جفاف بسبب ${f[4]} المسيطر على ${f[5]}. تمتلك ${f[1]} خريطة على ${f[6]} تدل على البحر الضائع. تواجه ${f[7]} وخيانة من ${f[8]}. تنتهي المعركة عند ${f[9]}.`
  },
  {
    id: 9,
    title: "شيفرة نيوتن الأخيرة",
    genre: "إثارة علمية",
    fields: ["اسم البطل", "العمر", "جامعة/أرشيف", "اسم العالم", "الاختراع", "الدولة/المدينة", "شخصية مساعدة", "مكان غير متوقع"],
    examples: ["د.سامي", "50", "أرشيف كامبردج", "ألبرت أينشتاين", "الطاقة اللاسلكية", "برلين", "طالبة ذكية", "محل ألعاب قديم"],
    template: (f) => `يعثر عالم الفيزياء ${f[0]} (${f[1]} عاماً) على ورقة في ${f[2]} تعود لـ ${f[3]} تحتوي على معادلة لـ ${f[4]}. يجد نفسه مطارداً فيهرب إلى ${f[5]} ليقابل ${f[6]}. يحاول حل المعادلة أثناء الاختباء في ${f[7]}.`
  },
  {
    id: 10,
    title: "مملكة ما وراء المرآة",
    genre: "فانتازيا",
    fields: ["اسم البطل", "العمر", "الغرفة/البيت", "اسم العالم", "وصف العالم", "اسم النبوءة", "اسم الملك", "اسم اللعنة", "عدد القطع", "أماكن مختلفة"],
    examples: ["حمزة", "12", "علية المنزل", "أرض الأحلام", "السحب مصنوعة من الحلوى", "نبوءة القمر", "الملك شادي", "لعنة النوم الأبدي", "7", "داخل الأشجار العملاقة"],
    template: (f) => `يكتشف ${f[0]} (${f[1]} عاماً) أن مرآة خزانته في ${f[2]} بوابة لعالم ${f[3]} حيث ${f[4]}. هناك يُعتبر ${f[0]} هو المختار حسب نبوءة ${f[5]} لإنقاذ الملك ${f[6]} من لعنة ${f[7]}. يجب جمع ${f[8]} قطع مخبأة في ${f[9]}.`
  }
];

export default function StoryLab() {
  const [step, setStep] = useState<'grid' | 'fields' | 'result'>('grid');
  const [selectedStory, setSelectedStory] = useState<StoryTemplate | null>(null);
  const [fieldValues, setFieldValues] = useState<string[]>([]);
  const [generatedStory, setGeneratedStory] = useState('');
  const [copied, setCopied] = useState(false);

  const pickStory = (story: StoryTemplate) => {
    setSelectedStory(story);
    setFieldValues(new Array(story.fields.length).fill(''));
    setStep('fields');
  };

  const generate = () => {
    if (selectedStory) {
      setGeneratedStory(selectedStory.template(fieldValues));
      setStep('result');
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 max-w-4xl mx-auto" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between bg-[#1A1A25] p-6 rounded-[2rem] border border-[#6C63FF]/20 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-[#6C63FF]/10 rounded-2xl text-[#6C63FF]"><BookOpen size={28} /></div>
          <div><h2 className="text-3xl font-black text-white italic">مختبر القصص</h2></div>
        </div>
        {step !== 'grid' && (
          <button onClick={() => setStep('grid')} className="p-3 bg-white/5 rounded-xl text-gray-400 hover:text-white transition-all">
            <RefreshCw size={20} />
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {step === 'grid' && (
          <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {STORY_TEMPLATES.map((story) => (
              <button key={story.id} onClick={() => pickStory(story)} className="h-28 rounded-[2rem] border-2 border-[#6C63FF]/10 bg-[#1A1A25] flex flex-col items-center justify-center hover:border-[#6C63FF] transition-all group shadow-lg">
                <span className="text-4xl font-black text-white group-hover:scale-110 transition-transform">{story.id}</span>
                <span className="text-base font-bold text-[#6C63FF] mt-2 opacity-80 group-hover:opacity-100 uppercase">{story.genre}</span>
              </button>
            ))}
          </motion.div>
        )}

        {step === 'fields' && selectedStory && (
          <motion.div key="fields" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-6">
            <div className="bg-[#1A1A25] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl">
              <h3 className="text-white font-black text-2xl mb-6 underline decoration-[#6C63FF] underline-offset-8">بيانات: {selectedStory.title}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedStory.fields.map((field, idx) => (
                  <div key={idx} className="space-y-2">
                    <label className="text-sm text-[#6C63FF] font-black mr-2 uppercase tracking-widest">{field}</label>
                    <input 
                      type="text" 
                      value={fieldValues[idx]} 
                      onChange={(e) => { const n = [...fieldValues]; n[idx] = e.target.value; setFieldValues(n); }} 
                      className="w-full bg-[#050507] border border-[#2A2A3A] rounded-2xl p-4 text-white text-base outline-none focus:border-[#6C63FF] transition-all placeholder:opacity-30" 
                      placeholder={`مثال: ${selectedStory.examples[idx]}...`} // هنا يظهر "الظل" بمثال ذكي
                    />
                  </div>
                ))}
              </div>
              <button onClick={generate} className="w-full mt-10 py-5 bg-[#6C63FF] text-white rounded-[2rem] text-xl font-black shadow-xl shadow-[#6C63FF]/20 flex items-center justify-center gap-3 active:scale-95 transition-all"><Wand2 size={24} /> توليد النص النهائي</button>
            </div>
          </motion.div>
        )}

        {step === 'result' && (
          <motion.div key="result" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
            <div className="bg-[#1A1A25] p-10 rounded-[3rem] border border-[#10B981]/20 shadow-2xl relative">
              <p className="text-gray-200 text-2xl leading-loose text-justify font-medium">{generatedStory}</p>
              <div className="flex gap-4 mt-12">
                <button onClick={() => { navigator.clipboard.writeText(generatedStory); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="flex-1 py-5 bg-[#10B981] text-black rounded-3xl text-lg font-black flex items-center justify-center gap-3 hover:scale-105 transition-all">
                  {copied ? <Check size={22} /> : <Copy size={22} />} {copied ? 'تم النسخ!' : 'نسخ النص'}
                </button>
                <button onClick={() => setStep('fields')} className="px-10 py-5 bg-white/5 text-white rounded-3xl text-lg font-black border border-white/10 hover:bg-white/10 transition-all">تعديل الحقول</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
