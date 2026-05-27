import React from "react";
import { motion } from "framer-motion";
import { Code, Cpu, ShieldCheck, Zap, User, Server } from "lucide-react";

export default function AboutUsContent({ language = 'ar' }: { language?: string }) {
  const tr = (ar: string, en: string, es: string) => language === 'en' ? en : language === 'es' ? es : ar;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-8 flex flex-col items-center justify-center text-center space-y-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-24 h-24 rounded-full bg-indigo-500/10 border-2 border-indigo-500 flex items-center justify-center text-indigo-500 mb-4 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
        <Cpu size={48} strokeWidth={1.5} />
      </motion.div>

      <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 drop-shadow-sm">
        {tr('مختبر ريفو', 'Revo Lab', 'Laboratorio Revo')}
      </h1>

      <p className="text-lg sm:text-xl font-bold text-gray-600 dark:text-gray-300 max-w-2xl leading-relaxed">
        {tr(
          'نظام متكامل وموزع يجمع أفضل الأدوات الذكية في واجهة واحدة سريعة ومحمية، مصمم لتعزيز إنتاجيتك بأقصى سرعة.',
          'An integrated and distributed system bringing the best smart tools into one fast and secure interface, designed to boost your productivity at maximum speed.',
          'Un sistema integrado y distribuido que reúne las mejores herramientas inteligentes en una interfaz rápida y segura, diseñada para impulsar su productividad a máxima velocidad.'
        )}
      </p>

      {/* Local Execution & Solo Developer Section */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="w-full bg-gradient-to-b from-indigo-500/10 to-transparent border border-indigo-500/20 rounded-3xl p-6 sm:p-8 shadow-xl shadow-indigo-500/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400" />
        
        <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-start gap-6 sm:gap-8">
          <div className="flex-1 flex flex-col items-center sm:items-start gap-3">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-indigo-700 dark:text-indigo-300 font-black text-xl w-full">
              <Server size={24} className="text-indigo-500" />
              {tr('خصوصيتك أولويتنا المطلقة', 'Privacy is Our Top Priority', 'La Privacidad es Nuestra Máxima Prioridad')}
            </div>
          <p className="text-sm sm:text-base font-bold text-gray-700 dark:text-gray-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: tr(
            'الأدوات التي تحمل شارة <span class="text-indigo-600 dark:text-indigo-400 font-black bg-indigo-50 dark:bg-indigo-500/10 px-1.5 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-500/30 mx-0.5">محلياً</span> تعمل بالكامل داخل متصفح جهازك فقط لا غير. لا يتم إرسال أي بيانات أو ملفات إلى خوادم خارجية أبداً، مما يضمن سرية أعمالك 100%.',
            'Tools marked with a <span class="text-indigo-600 dark:text-indigo-400 font-black bg-indigo-50 dark:bg-indigo-500/10 px-1.5 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-500/30 mx-0.5">Local</span> badge run entirely inside your device\'s browser only. No data or files are ever sent to external servers, ensuring 100% confidentiality.',
            'Las herramientas marcadas con la insignia <span class="text-indigo-600 dark:text-indigo-400 font-black bg-indigo-50 dark:bg-indigo-500/10 px-1.5 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-500/30 mx-0.5">Local</span> se ejecutan completamente solo en el navegador de su dispositivo. Nunca se envían datos a servidores externos, garantizando un 100% de confidencialidad.'
          )}} />
          </div>

          <div className="hidden sm:block w-px h-32 bg-indigo-500/20" />
          <div className="block sm:hidden w-full h-px bg-indigo-500/20" />
          
          <div className="flex-1 flex flex-col items-center sm:items-start gap-3">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-purple-700 dark:text-purple-300 font-black text-xl w-full">
              <User size={24} className="text-purple-500" />
              {tr('مبرمج وحيد، شغف كبير', 'Solo Developer, Big Passion', 'Desarrollador Independiente, Gran Pasión')}
            </div>
            <p className="text-sm sm:text-base font-bold text-gray-700 dark:text-gray-300 leading-relaxed">
              {tr(
                'تم تطوير وبناء وتصميم هذا النظام بالكامل بواسطة مبرمج وحيد، ليكون بيئة عملك المتكاملة والموثوقة بعيداً عن تعقيدات الشركات التقنية.',
                'This entire system was developed, designed, and built by a single solo developer to be your reliable workspace away from big tech complexities.',
                'Todo este sistema fue desarrollado y diseñado por un solo desarrollador independiente para ser su espacio de trabajo confiable lejos de la gran tecnología.'
              )}
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full mt-8">
        {[
          { icon: <Zap />, title: tr('سرعة البرق', 'Lightning Fast', 'Velocidad Relámpago'), desc: tr('واجهة محسنة بالكامل لا تستهلك موارد جهازك', 'Fully optimized interface with zero resource overhead', 'Interfaz totalmente optimizada sin sobrecarga de recursos') },
          { icon: <ShieldCheck />, title: tr('أمان مطلق', 'Total Security', 'Seguridad Total'), desc: tr('بيئة معزولة لتشغيل الأدوات بأمان تام', 'Isolated environment for safely running tools', 'Entorno aislado para ejecutar herramientas con total seguridad') },
          { icon: <Code />, title: tr('تقنيات حديثة', 'Modern Tech', 'Tecnología Moderna'), desc: tr('مبني بأحدث تقنيات الويب والتصميم العصري', 'Built with cutting-edge web technologies', 'Construido con tecnologías web de vanguardia') },
        ].map((feature, i) => (
          <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + (i * 0.1) }} className="p-6 rounded-3xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 flex flex-col items-center text-center gap-3 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-500">{feature.icon}</div>
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">{feature.title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{feature.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
