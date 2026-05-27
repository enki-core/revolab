import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardList, Plus, Trash2, CheckCircle2, Circle, Star, Zap, Layout } from 'lucide-react';
import { useLanguage } from '../../pages/index/hooks/useLanguage';
import { getTranslator } from '../../pages/index/utils/translator';

interface Task {
  id: number;
  text: string;
  completed: boolean;
  priority: boolean;
}

export default function RevoTasks() {
  const { language } = useLanguage();
  const t = getTranslator(language);

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('revo_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');

  useEffect(() => {
    localStorage.setItem('revo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newTask: Task = {
      id: Date.now(),
      text: input,
      completed: false,
      priority: false
    };
    setTasks([newTask, ...tasks]);
    setInput('');
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const togglePriority = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, priority: !t.priority } : t));
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="flex flex-col gap-6 text-gray-800 dark:text-gray-200" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/10 rounded-xl border border-indigo-200 dark:border-indigo-500/20 text-indigo-500 dark:text-indigo-400">
            <ClipboardList size={20} />
          </div>
          <div>
            <h2 className="text-gray-900 dark:text-white font-black text-xs uppercase tracking-widest leading-none">{t("إدارة المهام")}</h2>
            <p className="text-[8px] text-gray-400 dark:text-gray-500 font-mono mt-1 italic">MISSION CONTROL v2.1</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700">
          <Zap size={12} className="text-amber-500" />
          <span className="text-gray-800 dark:text-gray-200 font-mono text-[10px] font-bold">
            {tasks.filter(t => t.completed).length}/{tasks.length}
          </span>
        </div>
      </div>

      <form onSubmit={addTask} className="relative group">
        <input 
          type="text" 
          placeholder={t("مهمة جديدة...")}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-2xl py-4 pr-5 pl-14 text-gray-800 dark:text-gray-200 text-xs outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-all placeholder-gray-500 dark:placeholder-gray-400"
        />
        <button 
          type="submit"
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-all"
        >
          <Plus size={18} />
        </button>
      </form>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        <AnimatePresence>
          {tasks.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-10 text-gray-400 dark:text-gray-600">
              <Layout size={40} className="mx-auto mb-2" />
              <p className="text-[9px] font-mono uppercase tracking-widest">No Missions Active</p>
            </motion.div>
          ) : (
            tasks.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${task.completed ? 'bg-gray-100/50 dark:bg-gray-800/30 border-gray-200/50 dark:border-gray-700/30 opacity-60' : 'bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'}`}
              >
                <button onClick={() => toggleTask(task.id)} className="text-indigo-500 dark:text-indigo-400 shrink-0">
                  {task.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                </button>
                
                <span className={`flex-1 text-xs font-bold truncate ${task.completed ? 'line-through text-gray-500' : 'text-gray-800 dark:text-gray-200'}`}>
                  {task.text}
                </span>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => togglePriority(task.id)}
                    className={`transition-colors ${task.priority ? 'text-amber-500' : 'text-gray-400 dark:text-gray-600 hover:text-amber-400'}`}
                  >
                    <Star size={16} fill={task.priority ? "currentColor" : "none"} />
                  </button>
                  <button 
                    onClick={() => deleteTask(task.id)}
                    className="text-gray-400 hover:text-red-500 dark:text-gray-600 dark:hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
