import React, { useState, useEffect } from 'react';
import { Wallet, PlusCircle, MinusCircle, History, Trash2, AlertCircle, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Transaction {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  note: string;
  date: string;
}

export default function FinanceManager() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('revo_finance_data');
    return saved ? JSON.parse(saved) : [];
  });
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  // حفظ البيانات تلقائياً عند أي تغيير
  useEffect(() => {
    localStorage.setItem('revo_finance_data', JSON.stringify(transactions));
  }, [transactions]);

  const totalBalance = transactions.reduce((acc, curr) => {
    return curr.type === 'income' ? acc + curr.amount : acc - curr.amount;
  }, 0);

  const addTransaction = (type: 'income' | 'expense') => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    const newTransaction: Transaction = {
      id: Date.now(),
      type,
      amount: numAmount,
      note: note.trim() || (type === 'income' ? 'دخل إضافي' : 'مصاريف'),
      date: new Date().toLocaleString('ar-IQ', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }),
    };

    setTransactions([newTransaction, ...transactions]);
    setAmount('');
    setNote('');
  };

  const deleteTransaction = (id: number) => {
    if(confirm("حذف هذه العملية؟")) {
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const openStandalone = () => {
    window.open(`${window.location.origin}/?mode=mini&tool=FinanceManager`, '_blank');
  };

  return (
    <div className="flex flex-col space-y-6 p-2 select-none" dir="rtl">
      
      {/* زر التثبيت المستقل */}
      <div className="flex justify-end">
        <button onClick={openStandalone} className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] text-emerald-400 font-black uppercase tracking-tighter hover:bg-emerald-500/20 transition-all">
          <Download size={10} /> Install Wallet
        </button>
      </div>

      {/* بطاقة الرصيد الإجمالي */}
      <div className={`relative overflow-hidden p-6 rounded-[2.5rem] border transition-all duration-500 ${totalBalance >= 0 ? 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.1)]' : 'bg-red-500/10 border-red-500/30'}`}>
        <div className="flex justify-between items-center relative z-10">
          <div>
            <p className="text-[9px] text-gray-500 uppercase tracking-[0.2em] mb-1 font-black">الرصيد المتوفر</p>
            <h2 className={`text-4xl font-black font-mono tracking-tighter ${totalBalance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {totalBalance.toLocaleString()} <span className="text-xs opacity-50">IQD</span>
            </h2>
          </div>
          <Wallet size={32} className={totalBalance >= 0 ? 'text-emerald-500/40' : 'text-red-500/40'} />
        </div>
        
        {totalBalance < 0 && (
          <motion.div initial={{ x: -20 }} animate={{ x: 0 }} className="mt-4 flex items-center gap-2 text-red-500 text-[10px] font-black bg-red-500/10 p-2 rounded-xl border border-red-500/20 uppercase tracking-widest">
            <AlertCircle size={12} /> System Debt Alert
          </motion.div>
        )}
      </div>

      {/* واجهة الإدخال */}
      <div className="bg-[#12121A] p-5 rounded-[2rem] border border-white/5 space-y-4 shadow-2xl">
        <div className="space-y-3">
          <input 
            type="number" 
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-[#0A0A0F] border border-white/5 rounded-2xl px-5 py-5 text-white text-2xl font-black outline-none focus:border-emerald-500/30 transition-all text-center placeholder:text-gray-800"
          />
          <input 
            type="text" 
            placeholder="ملاحظة أو وصف العملية.."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-[#0A0A0F] border border-white/5 rounded-2xl px-5 py-4 text-xs text-white outline-none focus:border-indigo-500/30 transition-all text-right font-bold"
          />
        </div>

        <div className="flex gap-3">
          <button onClick={() => addTransaction('income')} className="flex-1 bg-emerald-600 text-white py-5 rounded-[1.5rem] font-black flex items-center justify-center gap-2 hover:bg-emerald-500 active:scale-95 transition-all shadow-lg shadow-emerald-900/20 uppercase text-xs">
            <PlusCircle size={18} /> حصلت
          </button>
          <button onClick={() => addTransaction('expense')} className="flex-1 bg-red-600 text-white py-5 rounded-[1.5rem] font-black flex items-center justify-center gap-2 hover:bg-red-500 active:scale-95 transition-all shadow-lg shadow-red-900/20 uppercase text-xs">
            <MinusCircle size={18} /> صرفت
          </button>
        </div>
      </div>

      {/* السجل */}
      <div className="space-y-3">
        <button onClick={() => setShowHistory(!showHistory)} className="w-full py-3 bg-white/5 text-gray-500 rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-2 hover:text-white transition-all">
          <History size={14} /> {showHistory ? 'Close Logs' : 'View History'}
        </button>

        <AnimatePresence>
          {showHistory && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-[#0A0A0F] rounded-[1.5rem] border border-white/5 p-2">
              <div className="space-y-2 max-h-[250px] overflow-y-auto no-scrollbar">
                {transactions.length === 0 ? (
                  <p className="text-center text-gray-700 text-[10px] py-10 font-black uppercase tracking-widest">No Logs Found</p>
                ) : (
                  transactions.map((t) => (
                    <div key={t.id} className="bg-white/[0.02] p-4 rounded-2xl border border-white/5 flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                          {t.type === 'income' ? <PlusCircle size={14} /> : <MinusCircle size={14} />}
                        </div>
                        <div>
                          <p className="text-[11px] font-black text-white">{t.note}</p>
                          <p className="text-[8px] text-gray-600 mt-0.5 font-mono">{t.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-xs font-black font-mono ${t.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                          {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()}
                        </span>
                        <button onClick={() => deleteTransaction(t.id)} className="text-gray-700 hover:text-red-500 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
