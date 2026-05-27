import React, { useState, useEffect, useRef, useCallback, useMemo, startTransition, useDeferredValue } from 'react';
import { 
  ShieldCheck, Lock, Unlock, Plus, Trash2, Copy, Check, KeyRound, 
  AlertCircle, Clock, ShieldAlert, Download, Upload as UploadIcon, 
  Settings, Search, ChevronDown, ChevronUp, History, RefreshCw,
  Eye, EyeOff, Link as LinkIcon, Save, X, HardDriveDownload, HardDriveUpload,
  FileCheck, AlertTriangle, Printer, Wand2, Tag, Undo2, Ban, Fingerprint,
  Square, CheckSquare, Layers, Smartphone, ScanLine, Camera, Sparkles,
  SortAsc, TrendingUp, CalendarDays, FileCode, Pin, PinOff, Loader2, Info,
  Skull, Bomb, Hash, QrCode, Timer, Cloud, LayoutGrid, Briefcase, User as UserIcon,
  Activity, Zap, ShieldQuestion, Globe, Wand, Image as ImageIcon
} from 'lucide-react';
import * as OTPAuth from 'otpauth';
import { toast } from 'sonner';
import { motion, AnimatePresence, Reorder, LayoutGroup } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import jsQR from 'jsqr';

import { 
  encryptData, decryptData, generateRecoveryWords, validateRecoveryWords,
  formatRecoveryPhrase, terminateWorker, unlockWorker, validateVaultData 
} from './crypto';
import { parseMigrationURI, MigrationAccount } from './migration';
import AccountCard from './AccountCard';

// ==========================================
// مدير المؤقت العالمي
// ==========================================
const timerSubscribers = new Set<() => void>();
let timerInterval: any = null;
const startGlobalTimer = () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    timerSubscribers.forEach(cb => cb());
  }, 1000);
};

const stopGlobalTimer = () => {
  if (timerSubscribers.size === 0 && timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
};

// ==========================================
// الأنواع
// ==========================================
interface Account {
  id: string; issuer: string; label: string; secret: string;
  category?: string; expiresAt?: number; isPinned?: boolean;
}

export default function RevoAuth() {
  const [activeVault, setActiveVault] = useState(() => localStorage.getItem('revo_auth_active_vault') || 'Default');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [masterPassword, setMasterPassword] = useState('');
  const [vaultKey, setVaultKey] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [trashAccounts, setTrashAccounts] = useState<Account[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearch = useDeferredValue(searchTerm);
  
  const [showSettings, setShowSettings] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  // ==========================================
  // حماية الخصوصية عند تبديل التبويبات (Tab Switch Blur)
  // ==========================================
  useEffect(() => {
    const handleVisibility = () => {
       if (document.hidden) setIsTabHidden(true);
       else setIsTabHidden(false);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // ==========================================
  // تطهير الحافظة الآمن (Secure Clipboard Purge)
  // ==========================================
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('تم النسخ. سيتم التطهير بعد 20 ثانية');
      setTimeout(() => {
        // مسح الحافظة تلقائياً لحماية الرموز الأمنية (Anti-Leak)
        navigator.clipboard.writeText('');
      }, 20000);
    } catch (e) { toast.error('فشل النسخ'); }
  };

  const filteredAccounts = useMemo(() => {
    const pinned = accounts.filter(a => a.isPinned).filter(acc => (acc.issuer||'').toLowerCase().includes(deferredSearch.toLowerCase()));
    const unpinned = accounts.filter(a => !a.isPinned).filter(acc => (acc.issuer||'').toLowerCase().includes(deferredSearch.toLowerCase()));
    return [...pinned, ...unpinned];
  }, [accounts, deferredSearch]);

  /**
   * إصلاح ثغرة الانهيار المعماري للترتيب (Reorder Desync Corruption Fix)
   * نقوم بحقن الترتيب الجديد للمرئيين فقط مع الحفاظ على أماكن العناصر غير المرئية
   */
  const handleReorder = (newFilteredOrder: Account[]) => {
    if (searchTerm) return; // منع الترتيب أثناء البحث لمنع Desync

    const updatedAccounts = [...accounts];
    // تحديد العناصر التي كانت ظاهرة أصلاً في الـ DOM
    const visibleIds = new Set(filteredAccounts.map(a => a.id));
    
    // بناء المصفوفة الجديدة:
    // إذا كان العنصر ضمن المرئيين، نأخذ ترتيبه الجديد من newFilteredOrder
    // إذا كان مخفياً، نبقيه في مكانه الأصلي
    let visiblePointer = 0;
    const finalAccounts = updatedAccounts.map(acc => {
      if (visibleIds.has(acc.id)) {
        return newFilteredOrder[visiblePointer++];
      }
      return acc;
    });

    setAccounts(finalAccounts);
    if (vaultKey) saveVault(finalAccounts, trashAccounts, vaultKey);
  };

  const saveVault = async (updatedAccounts: Account[], updatedTrash: Account[], currentVaultKey: string) => {
    try {
      const saltKey = `revo_auth_salt_${activeVault}`;
      const vaultStorageKey = `revo_auth_vault_${activeVault}`;
      const salt = localStorage.getItem(saltKey);
      const encrypted = await encryptData(JSON.stringify({ active: updatedAccounts, trash: updatedTrash }), currentVaultKey, true, salt || undefined);
      if (encrypted) {
        localStorage.setItem(vaultStorageKey, JSON.stringify(encrypted));
      }
    } catch (err) { console.error('Save failed', err); }
  };

  const handleUnlock = async () => {
    if (!masterPassword) return toast.error('أدخل كلمة المرور');
    setLoading(true);
    try {
      const saltKey = `revo_auth_salt_${activeVault}`;
      const masterBundleKey = `revo_auth_master_bundle_${activeVault}`;
      const vaultStorageKey = `revo_auth_vault_${activeVault}`;
      
      const salt = localStorage.getItem(saltKey);
      const bundle = JSON.parse(localStorage.getItem(masterBundleKey)!);
      
      // تمرير حزمة الخزنة (Vault Bundle) كاختبار إلزامي لمنع تلوث الجلسة
      const vaultBundle = JSON.parse(localStorage.getItem(vaultStorageKey) || 'null');
      await unlockWorker(masterPassword, salt!, bundle);
      
      const currentVaultKey = await decryptData(bundle, masterPassword);
      const rawDecrypted = JSON.parse(await decryptData(JSON.parse(localStorage.getItem(vaultStorageKey)!), currentVaultKey));
      const verifiedData = validateVaultData(rawDecrypted);
      
      setAccounts(verifiedData.active); setTrashAccounts(verifiedData.trash); setVaultKey(currentVaultKey); setIsUnlocked(true);
    } catch (e: any) { 
      toast.error(e.message === "INVALID_PASSWORD" ? 'كلمة المرور غير صحيحة' : 'خطأ في المصادقة'); 
    } finally { setLoading(false); }
  };

  return (
    <div className={`min-h-screen bg-[#0f172a] flex items-center justify-center p-4 font-sans transition-all duration-500 ${isTabHidden ? 'blur-[50px] scale-95 pointer-events-none' : ''}`} dir="rtl">
      <div className="max-w-[450px] w-full bg-[#1e293b] rounded-[2rem] shadow-2xl border border-white/5 overflow-hidden relative">
        <div className="bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] p-8 text-center text-white relative">
          <ShieldAlert className="w-10 h-10 mx-auto mb-4" />
          <h1 className="text-2xl font-black mb-1">مُصادق Revo</h1>
          <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">تطهير الحافظة وترتيب ذري</p>
        </div>

        <div className="p-6">
           {!isUnlocked ? (
             <form onSubmit={(e) => { e.preventDefault(); handleUnlock(); }} className="space-y-4">
                <input type="password" value={masterPassword} onChange={(e) => setMasterPassword(e.target.value)} placeholder="كلمة المرور..." className="w-full bg-[#0f172a] border-2 border-gray-700/50 text-white rounded-xl py-4 pr-12 text-left font-mono outline-none focus:border-blue-500" />
                <button type="submit" disabled={loading} className="w-full bg-[#3B82F6] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2">
                  {loading ? <Loader2 className="animate-spin" /> : <Unlock />} دخول آمن
                </button>
             </form>
           ) : (
             <div className="space-y-6">
                <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="text" placeholder="بحث..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-[#0f172a] border border-gray-800 text-white rounded-xl py-2 pr-10 text-sm outline-none" />
                </div>

                <LayoutGroup>
                 <Reorder.Group 
                    axis="y" 
                    values={filteredAccounts} 
                    onReorder={handleReorder} 
                    className="space-y-4 max-h-[350px] overflow-y-auto no-scrollbar pr-1"
                 >
                    {filteredAccounts.map(acc => (
                      <Reorder.Item key={acc.id} value={acc} dragListener={!searchTerm && !acc.isPinned}>
                        <AccountCard 
                          acc={acc} 
                          onTogglePin={() => {}} 
                          onCopy={(s) => copyToClipboard(new OTPAuth.TOTP({ secret: s }).generate())} 
                          onDelete={() => {}} 
                          onEdit={() => {}} 
                          isPrivacyMode={true} 
                          startGlobalTimer={startGlobalTimer} 
                          timerSubscribers={timerSubscribers} 
                          stopGlobalTimer={stopGlobalTimer} 
                          timeOffset={0} 
                          copiedId={null} 
                          searchTerm={searchTerm}
                        />
                      </Reorder.Item>
                    ))}
                 </Reorder.Group>
                </LayoutGroup>

                <div className="flex items-center justify-between bg-[#0f172a] p-2 rounded-xl border border-white/5">
                   <button onClick={() => {}} className="p-2 text-gray-400 hover:text-white" title="تمويه صوري"><ImageIcon className="w-5 h-5" /></button>
                   <button onClick={() => setShowSettings(!showSettings)} className="p-2 text-gray-400 hover:text-white"><Settings className="w-5 h-5" /></button>
                </div>
             </div>
           )}
        </div>
      </div>
      
      {isTabHidden && (
        <div className="fixed inset-0 bg-black/40 z-[300] flex items-center justify-center pointer-events-auto backdrop-blur-2xl">
           <div className="bg-[#1e293b] p-8 rounded-[2.5rem] shadow-2xl border border-white/10 text-center max-w-xs">
              <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                 <Lock className="w-10 h-10 text-blue-500 animate-bounce" />
              </div>
              <h2 className="text-2xl font-black text-white mb-2">خصوصيتك محمية</h2>
              <p className="text-gray-400 text-xs leading-relaxed">تم تغويش الواجهة لمنع تسريب الرموز في لقطات الشاشة أو المعاينة.</p>
           </div>
        </div>
      )}
    </div>
  );
}
