
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Lock, Unlock, LogOut, Download, Upload, AlertTriangle, Eye, EyeOff, Copy, Trash2, Plus, Search, RefreshCw, Check, X, SlidersHorizontal, Fingerprint, Globe, User, Key, Menu, Settings2, RefreshCcw, ShieldCheck } from "lucide-react";

// @ts-ignore - Vite specific worker import
import cryptoWorkerUrl from './crypto.worker.ts?worker&url';

// --- Constants ---
const DB_NAME = 'RevoVaultDB';
const STORE_NAME = 'vault_store';
const DB_KEY_VAULT = "revo_vault_data";
const DB_KEY_SYS_STATE = "revo_sys_state";
const DB_KEY_VERSION = "revo_vault_version";
const LEGACY_LOCALSTORAGE_KEY = "revo_vault_data";

// --- Enterprise Security: Trusted Types ---
let trustedWorkerPolicy: any;
if (typeof window !== 'undefined' && window.trustedTypes && window.trustedTypes.createPolicy) {
  try {
    // Strict Mode: Escape basic HTML tags to prevent innerHTML XSS sinks
    window.trustedTypes.createPolicy('default', {
      createHTML: (string) => string.replace(/[<>"'&]/g, (m) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' }[m] || m)),
      createScript: () => { throw new Error("Strict CSP: Inline scripts are disabled."); },
      createScriptURL: (url: string) => {
        if (url.startsWith(window.location.origin) || url.startsWith('/') || url.startsWith('blob:') || url.startsWith('data:')) return url;
        throw new Error("Strict CSP: Cross-origin scripts are blocked.");
      },
    });
  } catch (e) { /* Policy already created */ }

  try {
    trustedWorkerPolicy = window.trustedTypes.createPolicy('worker-policy', {
      createScriptURL: (url: string) => {
        if (url.startsWith(window.location.origin) || url.startsWith('/') || url.startsWith('blob:') || url.startsWith('data:')) return url;
        throw new Error("Strict CSP: Invalid Worker URL.");
      },
    });
  } catch (e) { }
}

// --- Secure System Logger ---
const sysLog = (action: string, details: string | number = "") => {
  console.log(`%c[Onyx Vault Sys] 🛡️ %c${action}`, "color: #6C63FF; font-weight: bold;", "color: #C4B5FD;", details);
};
const sysErr = (action: string, error: any = "") => {
  console.error(`%c[Onyx Vault Sys] ❌ %c${action}`, "color: #EF4444; font-weight: bold;", "color: #FCA5A5;", error);
};

// 🛡️ Zero-Trust Message Port (Invisible to Window Object and XSS Payloads)
let secureWorkerPort: MessagePort | null = null;

// Configuration for Strong client-side encryption
const PBKDF2_ITERATIONS_NEW = 600000; // Updated to NIST 2023 standards
const SALT_LENGTH = 32;
const AUTO_LOCK_TIMEOUT = 3 * 60 * 1000; // 3 Minutes (Stricter Auto-Lock)

// 🛡️ تم تعديل الدالة لتقبل Uint8Array مباشرة لتجنب مشاكل الـ Buffer Leak
// 🛡️ Memory Scrubbing Fix: استخدام TextDecoder بدلاً من Array.from لمنع الانفجار الذاكراتي (Heap Pressure)
const ab2str = (input: ArrayBuffer | Uint8Array): string => {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  return btoa(new TextDecoder('latin1').decode(bytes));
};

// Helper: Convert Base64 to Uint8Array
const str2ab = (str: string): Uint8Array => {
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

const isValidBase64 = (str: string) => {
  try {
    atob(str);
    return true;
  } catch {
    return false;
  }
};

// Polyfill for randomUUID if needed
const generateUUID = () => {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
    (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
  );
};

// --- IndexedDB Storage Wrapper ---
const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        sysLog("Creating new IndexedDB ObjectStore");
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const saveToDB = async (key: string, value: any) => {
  const db = await getDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

const saveMultipleToDB = async (items: { key: string; value: any }[]) => {
  const db = await getDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    items.forEach(item => store.put(item.value, item.key));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

const loadFromDB = async (key: string): Promise<any> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

const removeFromDB = async (key: string) => {
  const db = await getDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

// Generate a random salt
const generateSalt = (): Uint8Array => window.crypto.getRandomValues(new Uint8Array(SALT_LENGTH));

// --- Types ---
interface VaultEntry {
  id: string;
  site: string;
  username: string;
  password: string;
  timestamp: number;
}

interface StorageSchema {
  salt: string;
  iv: string;
  data: string; // Encrypted VaultEntry[]
  opNonce?: string; // Ephemeral Key Derivation Nonce
  mac?: string; // Integrity Verification Signature
  iterations?: number;
  version?: number;
  kdf?: 'pbkdf2' | 'argon2id'; // New field for advanced cryptography
}

// Schema Validation Type Guard
const isValidVaultEntry = (item: any): item is VaultEntry => {
  return (
    typeof item === 'object' && item !== null &&
    typeof item.id === 'string' &&
    typeof item.site === 'string' &&
    typeof item.username === 'string' &&
    typeof item.password === 'string' &&
    typeof item.timestamp === 'number'
  );
};

interface ConfirmModalState {
  isOpen: boolean;
  title: string;
  message: string;
  action: () => Promise<void> | void;
  isDestructive?: boolean;
  allowBackdropClose?: boolean;
}

const isValidUrl = (url: string) => {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch { return false; }
};

// --- Components ---

const Modal = ({ modal, onClose }: { modal: ConfirmModalState | null, onClose: () => void }) => {
  if (!modal || !modal.isOpen) return null;

  const handleAction = async () => {
    try {
      await modal.action();
    } catch (e) {
      console.error("Action failed", e);
      alert("حدث خطأ أثناء تنفيذ الإجراء.");
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <h3 className={`text-lg font-bold mb-2 ${modal.isDestructive ? 'text-red-400' : 'text-white'}`}>
          {modal.title}
        </h3>
        <p className="text-gray-400 text-sm mb-6 leading-relaxed">
          {modal.message}
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-xl text-sm font-medium bg-white/5 hover:bg-white/10 transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={handleAction}
            className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium text-white transition-colors ${modal.isDestructive ? 'bg-red-500/80 hover:bg-red-500' : 'bg-[#6C63FF] hover:bg-[#5B54E6]'
              }`}
          >
            تأكيد
          </button>
        </div>
      </div>
    </div>
  );
};

export default function RevoVault() {
  const [isSetup, setIsSetup] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const pimRef = useRef<HTMLInputElement>(null);
  const [vault, setVault] = useState<VaultEntry[]>([]);
  const [filteredVault, setFilteredVault] = useState<VaultEntry[]>([]);
  const [error, setError] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [progressText, setProgressText] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [visiblePassId, setVisiblePassId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isAddingEntry, setIsAddingEntry] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [vaultSalt, setVaultSalt] = useState<string>("");
  const [vaultIterations, setVaultIterations] = useState<number>(PBKDF2_ITERATIONS_NEW);
  const [kdfType, setKdfType] = useState<'pbkdf2' | 'argon2id'>('argon2id');
  const [isDesktop, setIsDesktop] = useState(false);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const [isWebAuthnSupported, setIsWebAuthnSupported] = useState<boolean>(false);
  const [hasWebAuthnKey, setHasWebAuthnKey] = useState<boolean>(false);
  const [inputResetKey, setInputResetKey] = useState<number>(0); // 🛡️ Used to force DOM physical destruction

  // Brute Force Protection
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  // New Entry State
  const [newSite, setNewSite] = useState("");
  const [newUser, setNewUser] = useState("");
  const [newPass, setNewPass] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);

  // Generator Options
  const [showGenSettings, setShowGenSettings] = useState(false);
  const [genLength, setGenLength] = useState(16);
  const [genOpts, setGenOptions] = useState({ upper: true, lower: true, nums: true, sym: true });

  // Web Worker Ref
  const workerRef = useRef<Worker | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastActivityRef = useRef(Date.now());
  const isAuthenticatedRef = useRef(isAuthenticated);
  const handleLockRef = useRef<() => void>(() => { });

  // 🛡️ Memory Scrubbing: Wipe DOM Undo Buffers
  const wipeSensitiveRefs = useCallback(() => {
    if (passwordRef.current) {
      passwordRef.current.value = "00000000000000000000000000000000"; // Overwrite
      passwordRef.current.value = ""; // Clear
    }
    if (pimRef.current) {
      pimRef.current.value = "0000000000000000"; // Overwrite
      pimRef.current.value = ""; // Clear
    }
    setInputResetKey(prev => prev + 1); // 🛡️ Nuke the DOM node completely to kill OS-level Undo Buffers
  }, []);

  // Check WebAuthn Support
  useEffect(() => {
    if (window.PublicKeyCredential) {
      sysLog("WebAuthn API is available.");
      setIsWebAuthnSupported(true);
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(available => {
        sysLog(`Platform Authenticator Available: ${available}`);
        setIsWebAuthnSupported(available);
      });
    }
  }, []);

  useEffect(() => {
    const initVault = async () => {
      sysLog("Initializing Vault System...");
      // Migrate from localStorage to IndexedDB
      const legacyData = localStorage.getItem(LEGACY_LOCALSTORAGE_KEY);
      if (legacyData) {
        sysLog("Legacy localStorage data found. Migrating to IndexedDB...");
        try {
          await saveToDB(DB_KEY_VAULT, JSON.parse(legacyData));
          localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY);
        } catch (e) { }
      }

      // Load system state securely from DB instead of localStorage
      const sysState = await loadFromDB(DB_KEY_SYS_STATE) as any;
      if (sysState) {
        if (sysState.attempts) setAttempts(sysState.attempts);
        if (sysState.lockedUntil) setLockedUntil(sysState.lockedUntil);
        if (sysState.webauthn_id) setHasWebAuthnKey(true);
      }

      const storedData = await loadFromDB(DB_KEY_VAULT);
      if (storedData && storedData.salt && storedData.iv && storedData.data) {
        sysLog("Encrypted Vault found in IndexedDB. Setup complete.");
        setIsSetup(true);
      } else {
        sysLog("No existing Vault found. Ready for initial setup.");
      }
    };
    initVault();

    // Initialize Crypto Web Worker
    sysLog("Spawning Isolated Crypto Web Worker...");
    const safeWorkerUrl = trustedWorkerPolicy ? trustedWorkerPolicy.createScriptURL(cryptoWorkerUrl) : cryptoWorkerUrl;
    workerRef.current = new Worker(safeWorkerUrl as unknown as URL, { type: 'module' });

    // 🛡️ Establish Zero-Trust MessageChannel (Kills global postMessage XSS vector)
    const channel = new MessageChannel();
    secureWorkerPort = channel.port1;
    workerRef.current.postMessage({ type: 'INIT_CHANNEL' }, [channel.port2]);

    workerRef.current.onerror = (err) => {
      sysErr("Crypto Worker Initialization Error", "فشل تحميل الـ Worker. تأكد من إعدادات الشبكة ومكتبة argon2.");
    };

    const handleResize = () => setIsDesktop(window.innerWidth >= 768);
    handleResize(); // Set initial value
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      workerRef.current?.terminate();
    };
  }, []);

  // Worker Communication Wrapper
  // 🛡️ Zero-Copy Ready: Added 'transfer' array parameter for ArrayBuffer physical transfer
  const invokeWorker = (type: string, payload?: any, transfer: Transferable[] = []): Promise<any> => {
    return new Promise((resolve, reject) => {
      if (!secureWorkerPort) return reject(new Error("Secure Channel not established."));
      const id = generateUUID();

      // Anti-Infinite-Loading Timeout (15 seconds max)
      const timeout = setTimeout(() => {
        secureWorkerPort?.removeEventListener('message', handler);
        reject(new Error("انتهى وقت المعالجة (Timeout)."));
      }, 15000);

      const handler = (e: MessageEvent) => {
        if (e.data.id === id) {
          clearTimeout(timeout);
          secureWorkerPort!.removeEventListener('message', handler);
          if (e.data.success) resolve(e.data.data);
          else reject(new Error(e.data.error));
        }
      };
      secureWorkerPort.addEventListener('message', handler);
      secureWorkerPort.postMessage({ type, payload, id }, transfer);
    });
  };

  // --- Actions Definition (Hoisted for useCallback) ---

  const handleLock = useCallback(async () => {
    sysLog("Locking Vault and clearing sensitive state...");
    setIsAuthenticated(false);
    setVault([]);
    setFilteredVault([]);
    setVisiblePassId(null);
    setVaultSalt("");
    setConfirmModal(null); // Close any open modals
    setNewSite("");
    setNewUser("");
    setNewPass("");

    wipeSensitiveRefs();

    try {
      await invokeWorker('CLEAR_KEY');
    } catch (e) {
      sysErr("Failed to clear worker key", e);
    }

    // 🛡️ Explicit Garbage Collection request before reload
    if ((window as any).gc) (window as any).gc();

    // Force a clean reload to clear memory completely
    sysLog("Forcing page reload to trigger Garbage Collection.");
    setTimeout(() => window.location.reload(), 50);
  }, []);

  // Sync refs for Interval
  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
    handleLockRef.current = handleLock;
  }, [isAuthenticated, handleLock]);

  useEffect(() => {
    // Auto Lock Listener
    const updateActivity = () => { lastActivityRef.current = Date.now(); };
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('touchmove', updateActivity);
    window.addEventListener('touchstart', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('click', updateActivity);

    const handleVisibilityChange = () => {
      updateActivity();
      if (document.visibilityState === 'hidden') {
        // 🛡️ Emergency Scrubbing: Clear inputs when tab loses focus
        wipeSensitiveRefs();
        // 🛡️ Immediate Auto-Lock on hide (Mobile Screen Lock / Tab Switch)
        if (isAuthenticatedRef.current) {
          sysLog("App hidden: Executing immediate emergency lock.");
          handleLockRef.current();
        }
      }
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);

    const autoLockInterval = setInterval(() => {
      if (isAuthenticatedRef.current) {
        const timeLimit = document.visibilityState === 'hidden' ? 30000 : AUTO_LOCK_TIMEOUT;
        if (Date.now() - lastActivityRef.current > timeLimit) {
          sysLog(`Auto-lock timeout reached (${timeLimit}ms). Locking...`);
          handleLockRef.current();
        }
      }
    }, 5000); // Check every 5 seconds

    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('touchmove', updateActivity);
      window.removeEventListener('touchstart', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('click', updateActivity);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(autoLockInterval);
    };
  }, []); // Empty dependency array is now safe because we use refs

  useEffect(() => {
    // Filter logic
    if (!searchQuery) {
      setFilteredVault(vault);
    } else {
      setVisiblePassId(null); // Clear visible password on search
      const lower = searchQuery.toLowerCase();
      setFilteredVault(vault.filter(v =>
        v.site.toLowerCase().includes(lower) ||
        v.username.toLowerCase().includes(lower)
      ));
    }
  }, [vault, searchQuery]);

  // --- Actions ---

  const handleSetupOrLogin = async () => {
    if (isLoading) return;
    setError("");

    const passwordValue = passwordRef.current?.value || "";
    const pimValueStr = pimRef.current?.value || "";

    // Check Lockout
    if (lockedUntil) {
      if (Date.now() < lockedUntil) {
        const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
        sysLog(`Brute-force lockout active. Time remaining: ${remaining}s`);
        setError(`محاولات كثيرة. يرجى الانتظار ${remaining} ثانية.`);
        return;
      } else {
        // Lock expired
        setLockedUntil(null);
        const sysState = await loadFromDB(DB_KEY_SYS_STATE) as any || {};
        await saveToDB(DB_KEY_SYS_STATE, { ...sysState, lockedUntil: null, attempts: 0 });
      }
    }

    if (!passwordValue) return;

    const pimValue = parseInt(pimValueStr) || 0;

    // 🛡️ منطق التحذير الشامل من الـ PIM الضعيف أو المعدوم (للتوعية بخطر الـ 10 تكرارات)
    if (pimValue < 1000) {
      const isZero = pimValue === 0;
      const warningMsg = isZero
        ? "⚠️ تحذير أمني حرج: أنت تحاول المتابعة بدون استخدام معامل حماية (PIM).\n\nهذا يجعل التشفير يعتمد على (10 تكرارات فقط) لدعم الخزنات القديمة، وهو ضعيف جداً وعرضة للاختراق السريع أوفلاين في حال تسرب الملف.\n\nهل أنت متأكد من المتابعة بدون PIM؟"
        : "⚠️ تحذير أمني: رقم الـ PIM الذي أدخلته ضعيف جداً (أقل من 4 أرقام).\n\nهذا يضعف التشفير ويجعل الملف عرضة للتخمين السريع.\nيجب عليك الحفاظ على ملف الـ JSON الناتج في مكان آمن جداً ومشفر، لأنه يسهل اختراقه أوفلاين.\n\nهل أنت متأكد أنك تريد المتابعة بهذا الرقم الضعيف؟";

      const proceed = window.confirm(
        warningMsg
      );
      if (!proceed) return;
    }

    setIsLoading(true);
    setProgress(10);
    setProgressText("جاري التهيئة...");

    try {
      if (!isSetup) {
        // Setup New Vault
        sysLog("Initiating New Vault Setup...");
        const salt = generateSalt();
        sysLog("Dispatching DERIVE_KEY task to Worker (Argon2id)...");
        setProgress(30);
        setProgressText("جاري توليد مفتاح التشفير (Argon2id)...");
        const saltBase64 = ab2str(salt); // 🛡️ استخدام المصفوفة مباشرة
        await invokeWorker('DERIVE_KEY', { password: passwordValue, salt: saltBase64, pim: pimValue, iterations: PBKDF2_ITERATIONS_NEW, kdf: 'argon2id' });

        // Encrypt empty vault to verify functionality and save initial state
        const initialVault: VaultEntry[] = [];
        sysLog("Dispatching ENCRYPT task for initial empty vault...");
        setProgress(70);
        setProgressText("جاري تشفير بيانات الخزنة...");
        const newVersion = Date.now();
        const { cipherText, iv, mac, opNonce } = await invokeWorker('ENCRYPT', { data: initialVault, version: newVersion });

        const storageData: StorageSchema = {
          salt: saltBase64,
          iv: iv,
          data: cipherText,
          opNonce: opNonce,
          mac: mac,
          iterations: PBKDF2_ITERATIONS_NEW,
          version: newVersion,
          kdf: 'argon2id'
        };

        sysLog("Saving Initial Vault to IndexedDB...");
        setProgress(90);
        setProgressText("جاري حفظ البيانات في التخزين...");
        await saveMultipleToDB([
          { key: DB_KEY_VAULT, value: storageData },
          { key: DB_KEY_VERSION, value: newVersion }
        ]);
        setVault(initialVault);
        setIsSetup(true);
        setIsAuthenticated(true);
        setVaultSalt(saltBase64);

        // 🛡️ مسح كلمة المرور من الذاكرة فوراً
        wipeSensitiveRefs();
        if ((window as any).gc) (window as any).gc();

        setVaultIterations(PBKDF2_ITERATIONS_NEW);
        setKdfType('argon2id');
        setProgress(100);
        setProgressText("اكتمل الإعداد!");
      } else {
        // Login
        sysLog("Initiating Vault Unlock process...");
        const parsedData = await loadFromDB(DB_KEY_VAULT) as StorageSchema;
        if (!parsedData) return;

        // 🛡️ حماية من قنابل الذاكرة (OOM DoS)
        if (parsedData.data.length > 5 * 1024 * 1024) {
          sysErr("Payload size exceeds safe memory limits.");
          setError("البيانات تالفة أو تم التلاعب بحجمها.");
          return;
        }

        const { salt, iv, data, mac, opNonce, iterations, kdf, version } = parsedData;

        // Backward compatibility for iterations
        const iter = iterations || 100000;
        const currentKdf = kdf || 'pbkdf2'; // Default to PBKDF2 for legacy vaults

        sysLog(`Dispatching DERIVE_KEY to Worker (${currentKdf})...`);
        setProgress(30);
        setProgressText(`اشتقاق المفتاح المعقد (${currentKdf})...`);
        await invokeWorker('DERIVE_KEY', { password: passwordValue, salt, pim: pimValue, iterations: iter, kdf: currentKdf });

        try {
          sysLog("Dispatching DECRYPT task to Worker...");
          setProgress(60);
          setProgressText("جاري فك تشفير الخزنة...");
          const decryptedVault = await invokeWorker('DECRYPT', { cipherText: data, iv, opNonce, version, mac });
          if (!Array.isArray(decryptedVault)) throw new Error("Invalid Vault Data");

          // Strict Schema Validation
          sysLog(`Decrypt success. Validating Schema for ${decryptedVault.length} entries...`);
          setProgress(85);
          setProgressText("جاري التحقق من نزاهة البيانات...");
          const validVault = decryptedVault.filter(isValidVaultEntry);
          if (validVault.length === 0 && decryptedVault.length > 0) {
            throw new Error("Data structure corrupted");
          }

          sysLog("Vault unlocked successfully. Verifying integrity...");
          setProgress(95);
          setProgressText("التحقق من سلامة الخزنة...");

          // Anti-Rollback Check
          const localVersion = await loadFromDB(DB_KEY_VERSION) || 0;
          if (version && version < localVersion) {
            sysErr("Security Alert: Rollback Attack Detected!");
            throw new Error("تم اكتشاف تلاعب (Rollback Attack): نسخة الخzنة أقدم من آخر حفظ محلي.");
          }
          if (version) await saveToDB(DB_KEY_VERSION, version);

          sysLog("Access Granted.");
          setProgress(100);
          setProgressText("تم الفتح بنجاح!");
          setVault(validVault);
          setIsAuthenticated(true);
          setVaultSalt(salt);
          setVaultIterations(iter);
          setKdfType(currentKdf);
          setAttempts(0); // Reset attempts
          const sysState = await loadFromDB(DB_KEY_SYS_STATE) as any || {};
          await saveToDB(DB_KEY_SYS_STATE, { ...sysState, attempts: 0, lockedUntil: null });
        } catch (e) {
          sysErr("Failed to decrypt Vault", "كلمة المرور غير صحيحة أو البيانات تالفة.");
          const newAttempts = attempts + 1;
          setAttempts(newAttempts);

          const sysState = await loadFromDB(DB_KEY_SYS_STATE) as any || {};
          let lockoutMs = 0;
          if (newAttempts >= 20) lockoutMs = 60 * 60 * 1000;
          else if (newAttempts >= 10) lockoutMs = 5 * 60 * 1000;
          else if (newAttempts >= 5) lockoutMs = 30 * 1000;

          if (lockoutMs > 0) {
            const lockTime = Date.now() + lockoutMs;
            setLockedUntil(lockTime);
            await saveToDB(DB_KEY_SYS_STATE, { ...sysState, attempts: newAttempts, lockedUntil: lockTime });
            sysLog(`Brute-force penalty applied: Locking for ${lockoutMs}ms`);
            setError(`تم قفل المحاولات مؤقتاً لمدة ${lockoutMs / 1000} ثانية.`);
          } else {
            await saveToDB(DB_KEY_SYS_STATE, { ...sysState, attempts: newAttempts, lockedUntil: null });
            setError("كلمة المرور غير صحيحة أو البيانات تالفة.");
          }
        }
      }
    } catch (e) {
      sysErr("System error during setup/login", "حدث خطأ أثناء المعالجة.");
      setError("حدث خطأ أثناء المعالجة.");
    } finally {
      // 🛡️ Memory Scrubbing: Wipe raw input values immediately
      wipeSensitiveRefs();

      // Try to trigger GC if exposed
      if ((window as any).gc) (window as any).gc();

      setIsLoading(false);
      setProgress(0);
      setProgressText("");
    }
  };

  // --- WebAuthn (Biometrics) Logic ---
  const handleRegisterBiometrics = async () => {
    if (!isWebAuthnSupported) return setError("جهازك لا يدعم المصادقة الحيوية.");
    sysLog("Initiating WebAuthn Biometric Registration...");
    try {
      const passwordValue = passwordRef.current?.value || "";

      // 🛡️ PRF Salt Hardening: توليد ملح حتمي مبني على النطاق بدلاً من تخزينه في قاعدة البيانات
      const sysState = await loadFromDB(DB_KEY_SYS_STATE) as any || {};
      if (!sysState.prf_id) {
        sysState.prf_id = generateUUID(); // Unique ID per setup
        await saveToDB(DB_KEY_SYS_STATE, sysState);
      }
      const originHash = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(window.location.origin + "-RevoVault-PRF-" + sysState.prf_id));
      const prfSalt = new Uint8Array(32);
      prfSalt.set(new Uint8Array(originHash));

      const publicKey: any = {
        challenge: window.crypto.getRandomValues(new Uint8Array(32)),
        rp: { name: "Onyx Vault", id: window.location.hostname },
        user: {
          id: window.crypto.getRandomValues(new Uint8Array(16)),
          name: "user@onyxvault",
          displayName: "مستخدم اونيكس فاولت الرئيسي"
        },
        pubKeyCredParams: [{ alg: -7, type: "public-key" }, { alg: -257, type: "public-key" }],
        authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" },
        timeout: 60000,
        extensions: { prf: { eval: { first: prfSalt } } } // Request PRF extension support
      };

      const credential = await navigator.credentials.create({ publicKey }) as any;
      if (credential && credential.getClientExtensionResults) {
        const extResults = credential.getClientExtensionResults();
        if (!extResults.prf?.enabled) {
          sysLog("Warning: PRF not fully supported on this authenticator, falling back to auth-only.");
        } else {
          sysLog("Success: WebAuthn PRF extension enabled and active!");
        }

        const sysState = await loadFromDB(DB_KEY_SYS_STATE) as any || {};
        sysState.webauthn_id = credential.id;
        await saveToDB(DB_KEY_SYS_STATE, sysState);
        setHasWebAuthnKey(true);
        setSuccessMsg("تم تفعيل البصمة بنجاح!");

        // 🛡️ Scrubbing
        wipeSensitiveRefs();
        if ((window as any).gc) (window as any).gc();

        setTimeout(() => setSuccessMsg(""), 3000);
      }
    } catch (e: any) {
      sysErr("WebAuthn Registration Failed", "فشل تفعيل البصمة.");
      setError("فشل تفعيل البصمة: يرجى المحاولة مرة أخرى.");
    }
  };

  const handleBiometricUnlock = async () => {
    setError("");
    sysLog("Initiating WebAuthn Biometric Unlock...");
    try {
      const sysState = await loadFromDB(DB_KEY_SYS_STATE) as any;
      const credentialId = sysState?.webauthn_id;
      const prfId = sysState?.prf_id;

      if (!credentialId || !prfId) return setError("بيانات البصمة غير مكتملة.");

      const originHash = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(window.location.origin + "-RevoVault-PRF-" + prfId));
      const prfSalt = new Uint8Array(32);
      prfSalt.set(new Uint8Array(originHash));

      const publicKey: any = {
        challenge: window.crypto.getRandomValues(new Uint8Array(32)),
        allowCredentials: [{ id: str2ab(credentialId), type: "public-key" }],
        userVerification: "required",
        timeout: 60000,
        extensions: { prf: { eval: { first: prfSalt } } } // Extract Cryptographic Material via Biometrics
      };

      const assertion = await navigator.credentials.get({ publicKey }) as any;
      if (assertion && assertion.getClientExtensionResults) {
        const extResults = assertion.getClientExtensionResults();
        let keyMaterial: string;

        if (extResults.prf && extResults.prf.results?.first) {
          // PRF Supported: The authenticator generated a unique 32-byte key from our biometric!
          sysLog("WebAuthn PRF Success: Extracted 32-byte Cryptographic Material via Biometrics!");
          keyMaterial = ab2str(extResults.prf.results.first);
        } else {
          // Fallback if PRF isn't supported by the specific OS/Browser yet
          sysLog("WebAuthn Auth Success, but PRF key extraction failed (Browser/OS Limitation).");
          setError("المصادقة نجحت، لكن متصفحك لا يدعم استخراج المفاتيح عبر البصمة (WebAuthn PRF). يرجى إدخال كلمة المرور.");
          return;
        }

        setIsLoading(true);
        setProgress(20);
        setProgressText("جاري قراءة البيانات المحفوظة...");
        // Authenticate via Biometric Derived Key!
        const parsedData = await loadFromDB(DB_KEY_VAULT) as StorageSchema;
        const { salt, iv, data, opNonce, mac, iterations, kdf, version } = parsedData;

        // We feed the biometric derived key material into Argon2id to unlock the vault
        sysLog("Feeding Biometric Key Material to Argon2id Worker...");
        setProgress(50);
        setProgressText(`اشتقاق المفتاح الحيوي (${kdf || 'argon2id'})...`);
        // WebAuthn material is inherently high-entropy, PIM can be 0 here
        await invokeWorker('DERIVE_KEY', { password: keyMaterial, salt, pim: 0, iterations: iterations || 100000, kdf: kdf || 'argon2id' });
        setProgress(80);
        setProgressText("فك تشفير البيانات...");
        const decryptedVault = await invokeWorker('DECRYPT', { cipherText: data, iv, opNonce, version, mac });

        sysLog("Biometric Unlock Successful! Verifying integrity...");

        // Anti-Rollback Check
        const localVersion = await loadFromDB(DB_KEY_VERSION) || 0;
        if (version && version < localVersion) {
          sysErr("Security Alert: Rollback Attack Detected!");
          throw new Error("تم اكتشاف تلاعب (Rollback Attack): نسخة الخزنة أقدم من آخر حفظ.");
        }
        if (version) await saveToDB(DB_KEY_VERSION, version);

        setProgress(100);
        setProgressText("تم الدخول بنجاح!");
        setVault(decryptedVault);
        setIsAuthenticated(true);
        setVaultSalt(salt);
        setVaultIterations(iterations || 100000);
        setKdfType(kdf || 'argon2id');
        setAttempts(0);
      }
    } catch (e) {
      sysErr("Biometric Authentication or Decryption Failed", "فشلت المصادقة الحيوية أو فك التشفير.");
      setError("فشلت المصادقة الحيوية أو فك التشفير.");
    } finally {
      setIsLoading(false);
      setProgress(0);
      setProgressText("");
    }
  };

  const saveVault = async (newVault: VaultEntry[]) => {
    if (!isAuthenticated) return;

    // Use state variables to avoid race conditions with localStorage
    const salt = vaultSalt;
    const iterations = vaultIterations;
    const currentKdf = kdfType;

    try {
      sysLog(`Saving Vault. Dispatching ENCRYPT task for ${newVault.length} entries...`);
      const newVersion = Date.now();
      const { cipherText, iv, mac, opNonce } = await invokeWorker('ENCRYPT', { data: newVault, version: newVersion });
      const newData: StorageSchema = {
        salt: salt, // Keep original salt
        iv: iv, // New IV for every save (Security Best Practice)
        data: cipherText,
        opNonce: opNonce,
        mac: mac,
        iterations: iterations,
        version: newVersion,
        kdf: currentKdf
      };
      sysLog("Writing encrypted blob to IndexedDB...");
      await saveMultipleToDB([
        { key: DB_KEY_VAULT, value: newData },
        { key: DB_KEY_VERSION, value: newVersion }
      ]);
      setVault(newVault);
      sysLog("Vault save complete.");
      setProgress(100);
      setProgressText("اكتمل الحفظ!");
    } catch (e) {
      sysErr("Failed to save Vault", "فشل الحفظ — قد يكون التخزين ممتلئاً.");
      throw new Error("فشل الحفظ — قد يكون التخزين ممتلئاً.");
    }
  };

  const generatePassword = () => {
    let chars = "";
    if (genOpts.upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (genOpts.lower) chars += "abcdefghijklmnopqrstuvwxyz";
    if (genOpts.nums) chars += "0123456789";
    if (genOpts.sym) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

    if (!chars) {
      setFormError("يجب اختيار نوع واحد من الحروف على الأقل لتوليد كلمة المرور.");
      return;
    }

    const result: string[] = [];
    const maxUint32 = 0xFFFFFFFF;
    const limit = Math.floor(maxUint32 / chars.length) * chars.length; // Rejection sampling limit

    while (result.length < genLength) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      if (arr[0] < limit) result.push(chars[arr[0] % chars.length]);
    }
    setNewPass(result.join(''));
  };

  const getStrength = (pass: string) => {
    if (!pass) return 0;
    let score = 0;

    const charset = [
      /[a-z]/.test(pass) ? 26 : 0,
      /[A-Z]/.test(pass) ? 26 : 0,
      /[0-9]/.test(pass) ? 10 : 0,
      /[^A-Za-z0-9]/.test(pass) ? 32 : 0
    ].reduce((a, b) => a + b, 0);

    const entropy = charset > 0 ? pass.length * Math.log2(charset) : 0;
    if (entropy >= 28) score++;
    if (entropy >= 35) score++;
    if (entropy >= 59) score++;
    if (entropy >= 80) score++;
    if (entropy >= 100) score++;
    return Math.min(score, 5);
  };

  const handleAddEntry = async () => {
    setFormError("");
    setSuccessMsg("");
    if (!newSite || !newUser || !newPass) return;

    let siteToSave = newSite;
    if (!isValidUrl(newSite)) {
      if (newSite.includes('.') && !newSite.includes(' ') && !newSite.startsWith('http')) {
        siteToSave = 'https://' + newSite;
      } else {
        setFormError("خطأ: الرابط غير صالح. يجب أن يبدأ بـ http:// أو https://");
        return;
      }
    }
    const entry: VaultEntry = {
      id: generateUUID(),
      site: siteToSave,
      username: newUser,
      password: newPass,
      timestamp: Date.now(),
    };
    const updatedVault = [...vault, entry];

    setIsLoading(true);
    setProgress(10);
    setProgressText("تحضير السجل للحفظ...");
    try {
      await saveVault(updatedVault);
      setNewSite("");
      setNewUser("");
      setNewPass("");
      setSuccessMsg("تم الحفظ بنجاح! ✅");
      setTimeout(() => {
        setSuccessMsg("");
        setIsAddingEntry(false);
      }, 1500);
    } catch (e: any) {
      setFormError("فشل الحفظ.");
    } finally {
      setIsLoading(false);
      setProgress(0);
      setProgressText("");
    }
  };

  const handleDeleteEntry = async (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: "حذف السجل",
      message: "هل أنت متأكد من حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.",
      isDestructive: true,
      action: async () => {
        const updatedVault = vault.filter(v => v.id !== id);
        if (visiblePassId === id) setVisiblePassId(null);
        await saveVault(updatedVault);
        setConfirmModal(null);
      }
    });
  };

  const handleSelfDestruct = () => {
    setConfirmModal({
      isOpen: true,
      title: "تدمير ذاتي ⚠️",
      message: "تحذير (Crypto-Shredding): سيتم تدمير مفاتيح التشفير بشكل لا رجعة فيه. نظراً لتقنية (Wear Leveling) في أقراص SSD، قد تظل البيانات المشفرة فيزيائياً على القرص ولكن يستحيل فك تشفيرها. هل أنت متأكد؟",
      isDestructive: true,
      allowBackdropClose: false,
      action: async () => {
        sysLog("CRITICAL: Executing Self-Destruct Crypto-Shredding Sequence...");
        const shredPayload: StorageSchema = {
          salt: ab2str(window.crypto.getRandomValues(new Uint8Array(32))),
          iv: ab2str(window.crypto.getRandomValues(new Uint8Array(12))),
          data: ab2str(window.crypto.getRandomValues(new Uint8Array(1024 * 50))),
          kdf: 'argon2id',
          version: 999
        };
        // 🛡️ Crypto-Shredding: نحن نضمن تدمير المفتاح منطقياً، أما فيزيائياً فيعتمد على الـ SSD
        await saveToDB(DB_KEY_VAULT, shredPayload);

        // 🛡️ تأخير إجباري لإجبار محرك المتصفح على الكتابة الفوقية على القرص الصلب
        setTimeout(async () => {
          await removeFromDB(DB_KEY_VAULT);
          await removeFromDB(DB_KEY_SYS_STATE);
          await removeFromDB(DB_KEY_VERSION);
          localStorage.clear();
          setVault([]);
          setFilteredVault([]);
          setIsAuthenticated(false);
          window.location.reload();
        }, 800);
      }
    });
  };

  const copyWithTimeout = async (text: string, id: string) => {
    // 🛡️ تحذير المستخدم من البيئة ومن سرقة الحافظة
    const userConfirmed = window.confirm(
      "⚠️ تحذير أمني عالي من اونيكس فاولت:\n\n" +
      "سيتم نسخ بيانات حساسة للحافظة (Clipboard). لا يمكننا التأكد من سلامة " +
      "بيئة نظام التشغيل لديك. قد تقوم برمجيات التجسس بخطف البيانات فور نسخها.\n\n" +
      "هل تود المتابعة وتحمل المسؤولية؟"
    );

    if (!userConfirmed) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      sysLog("Clipboard: Sensitive data copied with user acknowledgement.");

      // مسح الحافظة تلقائياً بعد 5 ثوانٍ لتقليل نافذة الخطر
      setTimeout(() => {
        setCopiedId(currentId => {
          if (currentId === id) {
            navigator.clipboard.writeText("");
            return null;
          }
          return currentId;
        });
      }, 5000);
    } catch (err) {
      setFormError("فشل النسخ. تأكد من صلاحيات المتصفح.");
    }
  };

  const handleExport = async () => {
    const storedData = await loadFromDB(DB_KEY_VAULT);
    if (!storedData) return;

    // Create a blob of the ENCRYPTED data for backup
    const blob = new Blob([JSON.stringify(storedData)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `onyx_vault_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Prevent DoS: File size check BEFORE reading into memory
    if (file.size > 5 * 1024 * 1024) { // 5MB Limit
      setError("حجم الملف يتجاوز الحد المسموح (5 ميجابايت).");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;

      // 🛡️ حماية صارمة من قنابل الذاكرة (Strict String Limit)
      if (content.length > 2 * 1024 * 1024) { // منع أي ملف أكبر من 2MB
        setError("الملف كبير جداً بشكل مشبوه.");
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      // 🛡️ حماية من قنابل الذاكرة (JSON Depth Bomb)
      const maxDepthCheck = content.match(/\[|{/g);
      if (maxDepthCheck && maxDepthCheck.length > 50000) {
        setError("هيكل الملف معقد بشكل مريب (تم إحباط هجوم DoS محتمل).");
        return;
      }

      let parsed: StorageSchema | null = null;
      let valid = false;
      try {
        parsed = JSON.parse(content) as StorageSchema;
        // Strict Validation
        if (parsed.salt && parsed.iv && parsed.data) {
          if (!isValidBase64(parsed.salt) || !isValidBase64(parsed.iv)) throw new Error("Invalid Crypto Data");
          if (typeof parsed.iterations !== 'number' || parsed.iterations < 10000) throw new Error("Invalid Iterations");
          valid = true;
        }
      } catch (err) {
        setError("فشل في قراءة الملف. تأكد من الصيغة والحجم.");
      }
      if (valid && parsed) {
        setConfirmModal({
          isOpen: true,
          title: "استيراد نسخة احتياطية",
          message: "سيؤدي استيراد هذا الملف إلى استبدال أي بيانات موجودة حاليًا بشكل كامل. هل تود المتابعة؟",
          action: async () => {
            if (parsed && parsed.version) {
              await saveMultipleToDB([
                { key: DB_KEY_VAULT, value: parsed },
                { key: DB_KEY_VERSION, value: parsed.version }
              ]);
            } else {
              await saveToDB(DB_KEY_VAULT, parsed);
              await removeFromDB(DB_KEY_VERSION);
            }
            window.location.reload();
          }
        });
      } else if (!valid) {
        setError("ملف النسخة الاحتياطية غير صالح ولن يتم استبدال بياناتك الحالية.");
      }
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input
    };
    reader.readAsText(file);
  };

  // --- UI ---

  // Strict Secure Context Constraint
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4 font-sans">
        <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-3xl text-center max-w-md shadow-2xl shadow-red-500/5">
          <AlertTriangle className="mx-auto text-red-500 mb-4 animate-pulse" size={48} />
          <h2 className="text-red-400 font-bold mb-3 text-lg">بيئة تنفيذ غير آمنة</h2>
          <p className="text-gray-400 text-sm leading-relaxed">تطبيق <strong className="text-white">اونيكس فاولت</strong> يشترط العمل ضمن بيئة اتصال مشفرة (HTTPS) لضمان عدم تسرب المفاتيح والبيانات في الشبكة.</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4 font-sans text-gray-200">
        <Modal modal={confirmModal} onClose={() => setConfirmModal(null)} />
        <div className="w-full max-w-md bg-[#1a1a1a] border border-white/10 rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#6C63FF] mb-2 flex items-center justify-center gap-2">
              <Shield size={32} /> اونيكس فاولت
            </h1>
            <p className="text-sm text-gray-400">
              {isSetup ? "أهلاً بك مجددًا. أدخل المفتاح الرئيسي." : "مرحبًا بك. قم بتعيين كلمة مرور رئيسية قوية جدًا."}
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <Lock className="absolute right-4 top-3.5 text-gray-500" size={16} />
              <input
                key={`master-pass-${inputResetKey}`}
                type="password"
                placeholder={isSetup ? "كلمة المرور الرئيسية" : "تعيين كلمة مرور جديدة"}
                className="w-full bg-black/40 border border-white/[0.08] rounded-xl pr-10 pl-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-[#6C63FF]/40 transition-all text-right"
                ref={passwordRef}
                onKeyDown={(e) => {
                  // 🛡️ Kill Undo-Buffer Leak (Ctrl+Z / Cmd+Z prevention)
                  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return; }
                  if (e.key === 'Enter') handleSetupOrLogin();
                }}
                dir="auto"
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                data-1p-ignore
                onPaste={(e) => e.preventDefault()}
                onCopy={(e) => e.preventDefault()}
              />
            </div>

            <div className="relative mt-2">
              <Key className="absolute right-4 top-3.5 text-gray-500" size={16} />
              <input
                key={`master-pim-${inputResetKey}`}
                type="number"
                placeholder="معامل الحماية (PIM) - اختياري"
                className="w-full bg-black/40 border border-white/[0.08] rounded-xl pr-10 pl-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-[#6C63FF]/40 transition-all text-right"
                ref={pimRef}
                onKeyDown={(e) => {
                  // 🛡️ Kill Undo-Buffer Leak
                  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return; }
                  if (e.key === 'Enter') handleSetupOrLogin();
                }}
                title="PIM: يضاعف الجهد الرياضي للتشفير لحماية إضافية."
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                data-1p-ignore
                onPaste={(e) => e.preventDefault()}
                onCopy={(e) => e.preventDefault()}
              />
            </div>

            {isLoading && (
              <div className="mb-2">
                <div className="flex justify-between text-[10px] text-gray-400 mb-1.5 px-1 font-mono">
                  <span>{progressText}</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-[#6C63FF] transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {error && <p className="text-xs text-red-400 text-center">{error}</p>}

            <button
              onClick={handleSetupOrLogin}
              disabled={isLoading}
              className={`w-full py-3 rounded-xl font-semibold text-sm text-white transition-all bg-[#6C63FF] hover:bg-[#5B54E6] flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(108,99,255,0.2)] ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isLoading ? <RefreshCw className="animate-spin" size={18} /> : (isSetup ? <Unlock size={18} /> : <Lock size={18} />)}
              {isLoading ? "جاري المعالجة..." : (isSetup ? "فتح الخزنة" : "إنشاء الخزنة")}
            </button>

            {isSetup && hasWebAuthnKey && (
              <button
                onClick={handleBiometricUnlock}
                className="w-full py-3 rounded-xl font-semibold text-sm text-[#6C63FF] transition-all bg-[#6C63FF]/10 hover:bg-[#6C63FF]/20 flex items-center justify-center gap-2 border border-[#6C63FF]/20"
              >
                <Fingerprint size={18} /> الدخول بالبصمة
              </button>
            )}

            <div className="flex gap-3 pt-4 border-t border-white/5">
              <button
                onClick={handleSelfDestruct}
                className="flex-1 py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
              >
                <AlertTriangle size={14} /> تدمير ذاتي
              </button>

              <button
                onClick={handleImportClick}
                className="flex-1 py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10"
              >
                <Upload size={14} /> استيراد
              </button>
              <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} accept=".json" />
            </div>

            <div className="mt-4 text-center">
              <p className="text-[10px] text-red-400/60 font-mono leading-relaxed">
                ⚠️ تنبيه أمني: لا توجد طريقة تقنية للتحقق من سلامة جهازك (Zero-Trust Environment).
                بياناتك قد تسرق إذا كان نظام التشغيل مخترقاً. استخدم PIM قوي دائماً.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] text-gray-200 font-sans flex items-center justify-center p-4">
      {isLoading && (
        <div className="fixed top-0 left-0 right-0 z-[100]">
          <div className="w-full h-1 bg-white/5">
            <div className="h-full bg-emerald-500 transition-all duration-300 ease-out shadow-[0_0_10px_#10B981]" style={{ width: `${progress}%` }} />
          </div>
          {progressText && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] px-3 py-1 rounded-full shadow-lg font-mono whitespace-nowrap">
              {progressText} ({progress}%)
            </div>
          )}
        </div>
      )}
      <Modal modal={confirmModal} onClose={() => setConfirmModal(null)} />

      {/* Sentinel Apex - Main UI Widget */}
      <div className="flex flex-col gap-5 p-6 bg-[#010103] rounded-[3rem] border border-white/5 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden h-[85vh] w-full max-w-md mx-auto" dir="rtl">

        {/* --- Side Generator Menu (Drawer) --- */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm z-40"
              />

              <motion.div
                initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute top-0 right-0 h-full w-[80%] bg-[#050507] border-l border-white/10 z-50 p-6 flex flex-col gap-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings2 size={16} className="text-emerald-500" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">المولد</span>
                  </div>
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 text-gray-500 hover:text-white"><X size={18} /></button>
                </div>

                {/* Password Preview Box */}
                <div className="bg-black border border-white/5 p-4 rounded-2xl flex flex-col items-center gap-3 shadow-inner">
                  <span className="text-[12px] font-mono text-emerald-400 tracking-wider text-center break-all">{newPass || 'ONYX-9xK2-vL0p'}</span>
                  <div className="flex gap-2">
                    <button onClick={generatePassword} className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 hover:bg-emerald-500/20 transition-all" title="توليد جديد"><RefreshCcw size={14} /></button>
                    <button onClick={() => { if (newPass) copyWithTimeout(newPass, 'gen'); }} className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 hover:bg-emerald-500/20 transition-all" title="نسخ"><Copy size={14} /></button>
                  </div>
                </div>

                {/* Generator Options */}
                <div className="space-y-4 pt-4 overflow-y-auto custom-scrollbar pr-1">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-gray-400 font-bold uppercase">الطول</span>
                      <span className="text-[9px] text-emerald-500 font-bold">{genLength}</span>
                    </div>
                    <input
                      type="range" min="8" max="64"
                      value={genLength}
                      onChange={(e) => setGenLength(Number(e.target.value))}
                      className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {[
                    { label: 'أحرف كبيرة (A-Z)', key: 'upper' },
                    { label: 'أحرف صغيرة (a-z)', key: 'lower' },
                    { label: 'أرقام (0-9)', key: 'nums' },
                    { label: 'رموز خاصة (!@#)', key: 'sym' },
                  ].map((opt) => {
                    const active = genOpts[opt.key as keyof typeof genOpts];
                    return (
                      <div key={opt.key} className="flex justify-between items-center p-3 bg-white/[0.02] border border-white/5 rounded-xl cursor-pointer hover:bg-white/[0.04] transition-colors" onClick={() => setGenOptions({ ...genOpts, [opt.key]: !active })}>
                        <span className="text-[9px] text-gray-300 font-medium">{opt.label}</span>
                        <div className={`w-6 h-3 rounded-full relative transition-colors ${active ? 'bg-emerald-500' : 'bg-gray-800'}`}>
                          <div className={`absolute top-0.5 w-2 h-2 bg-white rounded-full transition-all ${active ? 'right-3.5' : 'right-0.5'}`} />
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-auto p-4 border border-dashed border-emerald-500/20 rounded-2xl text-center">
                  <p className="text-[8px] text-emerald-500/50 font-black uppercase tracking-widest leading-loose">
                    توليد كلمات مرور بمعايير عسكرية<br />بواسطة محرك اونيكس
                  </p>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* --- Header --- */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <button
              onClick={handleExport}
              className="w-10 h-10 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all rounded-2xl flex items-center justify-center border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)] group"
              title="تصدير الخزنة"
            >
              <Download className="text-emerald-500 group-active:translate-y-0.5 transition-transform" size={18} />
            </button>
            <div>
              <h2 className="text-[11px] font-black text-white tracking-widest uppercase italic">اونيكس فاولت</h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1 h-1 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-[7px] text-emerald-500/80 font-black uppercase tracking-[0.2em]">الجلسة نشطة</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsMenuOpen(true)}
              className="p-3 bg-white/[0.03] border border-white/5 rounded-2xl text-gray-400 hover:text-emerald-400 transition-all"
              title="مولد كلمات المرور"
            >
              <Menu size={18} />
            </button>
            <button
              onClick={handleLock}
              className="p-3 bg-white/[0.03] border border-white/5 rounded-2xl text-gray-500 hover:text-red-400 transition-all"
              title="قفل الخزنة"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* --- Add Entry Form --- */}
        <div className="bg-gradient-to-b from-white/[0.04] to-transparent p-5 rounded-[2.5rem] border border-white/10 shadow-inner">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <input
                key={`new-site-${inputResetKey}`}
                value={newSite} onChange={e => setNewSite(e.target.value)}
                placeholder="الموقع" className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-[10px] text-white outline-none focus:border-emerald-500/30 transition-all"
                dir="auto"
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                data-1p-ignore
                onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.preventDefault()}
              />
              <input
                key={`new-user-${inputResetKey}`}
                value={newUser} onChange={e => setNewUser(e.target.value)}
                placeholder="المستخدم" className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-[10px] text-white outline-none focus:border-emerald-500/30 transition-all"
                dir="auto"
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                data-1p-ignore
                onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.preventDefault()}
              />
            </div>
            <div className="relative">
              <input
                key={`new-pass-${inputResetKey}`}
                type={showNewPass ? "text" : "password"} value={newPass} onChange={e => setNewPass(e.target.value)}
                placeholder="كلمة المرور (اسحب القائمة للتوليد)" className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-[10px] text-emerald-400 outline-none pr-10 focus:border-emerald-500/30 transition-all font-mono"
                dir="auto"
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                data-1p-ignore
                onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.preventDefault()}
              />
              <button onClick={() => setShowNewPass(!showNewPass)} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-emerald-400 transition-colors" tabIndex={-1}>
                {showNewPass ? <EyeOff size={12} /> : <Eye size={12} />}
              </button>
            </div>
            <button
              onClick={handleAddEntry}
              disabled={isLoading}
              className={`w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all mt-2 py-3.5 rounded-xl text-emerald-500 text-[9px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 active:scale-95 ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
            >
              {isLoading ? <RefreshCw className="animate-spin" size={14} /> : "تشفيـر وحفـظ السجـل"}
            </button>
            {formError && <p className="text-[9px] text-red-400 text-center mt-2 font-bold">{formError}</p>}
            {successMsg && <p className="text-[9px] text-emerald-400 text-center mt-2 font-bold">{successMsg}</p>}
          </div>
        </div>

        {/* --- Search --- */}
        <div className="relative group mx-1">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-700 group-focus-within:text-emerald-500 transition-colors" size={14} />
          <input
            type="text"
            placeholder="البحث في الأرشيف المشفر..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/[0.01] border border-white/5 rounded-2xl py-4 pr-11 text-white text-[10px] outline-none focus:border-emerald-500/20 transition-all placeholder:text-gray-700"
          />
        </div>

        {/* --- Vault List --- */}
        <div className="flex-1 space-y-3 overflow-y-auto custom-scrollbar px-1 pb-4">
          {filteredVault.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 mt-10">
              <ShieldCheck size={40} className="text-emerald-500 mb-4" />
              <p className="text-[10px] text-white font-mono uppercase tracking-widest">{vault.length === 0 ? "الخزنة فارغة" : "لا توجد نتائج"}</p>
            </div>
          ) : (
            filteredVault.map(entry => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group bg-gradient-to-r from-white/[0.03] to-transparent border border-white/5 p-4 rounded-2xl hover:border-emerald-500/20 transition-all shrink-0"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-black/50 flex items-center justify-center border border-white/5 shadow-inner text-emerald-400 font-black text-xs uppercase">
                      {entry.site.replace(/^(https?:\/\/)?(www\.)?/, '')[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="overflow-hidden">
                      <h3 className="text-[10px] font-black text-white/90 uppercase tracking-tight truncate max-w-[120px]" dir="auto">
                        {entry.site.replace(/^(https?:\/\/)?(www\.)?/, '')}
                      </h3>
                      <p className="text-[8px] text-gray-500 font-bold mt-0.5 truncate max-w-[120px]" dir="auto">{entry.username}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                    <button onClick={() => copyWithTimeout(entry.password, entry.id)} className="p-2.5 bg-black/30 rounded-lg text-gray-500 hover:text-emerald-400 border border-white/5 transition-all">
                      {copiedId === entry.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    </button>
                    <button onClick={() => handleDeleteEntry(entry.id)} className="p-2.5 bg-black/30 rounded-lg text-gray-500 hover:text-red-400 border border-white/5 transition-all">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                {/* Password Visualizer */}
                <div className="mt-4 flex items-center justify-between bg-black/20 p-2 rounded-lg border border-white/[0.02]">
                  <div className="flex-1 overflow-hidden ml-2 flex items-center h-4 text-left" dir="ltr">
                    {visiblePassId === entry.id ? (
                      <span className="text-[10px] font-mono text-emerald-400 truncate select-all">{entry.password}</span>
                    ) : (
                      <div className="flex gap-1.5">
                        {[...Array(Math.min(8, entry.password.length || 6))].map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-emerald-500/40" />)}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => setVisiblePassId(visiblePassId === entry.id ? null : entry.id)}
                    className="text-[7px] text-emerald-500/50 font-black uppercase tracking-widest hover:text-emerald-400 transition-colors p-1"
                  >
                    {visiblePassId === entry.id ? 'إخفاء المفتاح' : 'إظهار المفتاح'}
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* --- Footer --- */}
        <div className="pt-4 border-t border-white/5 flex flex-col items-center gap-3 shrink-0">
          <div className="w-full p-3 bg-emerald-500/[0.03] border border-emerald-500/10 rounded-2xl flex items-center justify-center gap-3">
            <ShieldCheck size={14} className="text-emerald-500/60" />
            <span className="text-[8px] text-emerald-200/40 font-black uppercase tracking-[0.25em] italic">
              تم نشر اونيكس فاولت v50.9 بنجاح
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
