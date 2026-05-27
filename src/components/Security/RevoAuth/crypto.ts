// RevoAuth Cryptography Module
// Enterprise-grade AES-GCM 256-bit encryption with PBKDF2 key derivation (600,000 iterations)

let worker: Worker | null = null;
const pendingRequests = new Map<string, { resolve: (val: any) => void, reject: (err: any) => void }>();

// نظام طابور العمليات (Mutex Queue) لمنع تضارب الحفظ وتسابق البيانات
let taskQueue: Promise<any> = Promise.resolve();

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./crypto.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const { id, result, error } = e.data;
      const request = pendingRequests.get(id);
      if (request) {
        if (error) request.reject(new Error(error));
        else request.resolve(result);
        pendingRequests.delete(id);
      }
    };
  }
  return worker;
}

export function terminateWorker() {
  if (worker) {
    worker.postMessage({ type: 'PURGE', id: 'purge' });
    worker.terminate();
    worker = null;
    
    // تنظيف نظيف للوعود المعلقة لمنع تسريب الذاكرة (Memory Leak)
    pendingRequests.forEach(req => req.reject(new Error("Worker terminated by user")));
    pendingRequests.clear();
  }
}

/**
 * دالة التحقق من صحة هيكل الحساب (Schema Guard)
 */
export function validateVaultData(data: any): { active: any[], trash: any[] } {
  if (!data || typeof data !== 'object') return { active: [], trash: [] };
  
  const validate = (list: any[]) => {
    if (!Array.isArray(list)) return [];
    return list.filter(acc => {
      return (
        acc && typeof acc === 'object' &&
        typeof acc.id === 'string' && acc.id.length < 100 &&
        typeof acc.issuer === 'string' && acc.issuer.length < 100 &&
        typeof acc.secret === 'string' && acc.secret.length < 200 &&
        typeof acc.label === 'string' && acc.label.length < 100
      );
    });
  };

  return {
    active: validate(data.active),
    trash: validate(data.trash)
  };
}

// استخدام مولد معرّفات آمن عتادياً لمنع هجمات Spoofing
function generateSecureId() {
  return crypto.randomUUID();
}

/**
 * تنفيذ العمليات في طابور لضمان عدم تسابق البيانات (Data Race)
 * تصحيح: يجب تحديث الطابور بكل عملية جديدة لضمان التسلسل الحقيقي
 */
async function enqueueTask<T>(taskCreator: () => Promise<T>): Promise<T> {
  const newTask = taskQueue.then(taskCreator);
  taskQueue = newTask.catch(() => {}); // استمرار الطابور حتى لو فشلت مهمة
  return newTask;
}

export async function unlockWorker(masterSecret: string, saltB64: string, testBundle?: any): Promise<void> {
  return enqueueTask(() => {
    const id = generateSecureId();
    return new Promise((resolve, reject) => {
      pendingRequests.set(id, { resolve, reject });
      getWorker().postMessage({ id, type: 'UNLOCK', payload: { masterSecret, saltB64, testBundle } });
    });
  });
}

export async function encryptData(text: string, secret: string, isVaultSave: boolean = false, saltB64?: string): Promise<any> {
  return enqueueTask(() => {
    const id = generateSecureId();
    return new Promise((resolve, reject) => {
      pendingRequests.set(id, { resolve, reject });
      getWorker().postMessage({ id, type: 'ENCRYPT', payload: { text, secret, isVaultSave, saltB64 } });
    });
  });
}

export async function decryptData(bundle: any, secret: string): Promise<string> {
  return enqueueTask(() => {
    const id = generateSecureId();
    return new Promise((resolve, reject) => {
      pendingRequests.set(id, { resolve, reject });
      getWorker().postMessage({ id, type: 'DECRYPT', payload: { bundle, secret } });
    });
  });
}

// BIP39
import bip39WordsRaw from './bip39_utf8.txt?raw';
const BIP39_WORDS = bip39WordsRaw.split(/\s+/).filter(w => w.length > 0);

export async function generateRecoveryWords(): Promise<string[]> {
  const entropy = crypto.getRandomValues(new Uint8Array(16));
  const hashBuffer = await crypto.subtle.digest("SHA-256", entropy);
  const hashArray = new Uint8Array(hashBuffer);
  const checksum = hashArray[0] >> 4;
  const bits: number[] = [];
  for (let i = 0; i < entropy.length; i++) {
    for (let j = 7; j >= 0; j--) bits.push((entropy[i] >> j) & 1);
  }
  for (let j = 3; j >= 0; j--) bits.push((checksum >> j) & 1);
  const words: string[] = [];
  for (let i = 0; i < 12; i++) {
    let index = 0;
    for (let j = 0; j < 11; j++) index = (index << 1) | bits[i * 11 + j];
    words.push(BIP39_WORDS[index]);
  }
  return words;
}

export async function validateRecoveryWords(words: string[]): Promise<boolean> {
  if (words.length !== 12) return false;
  try {
    const bits: number[] = [];
    for (const word of words) {
      const index = BIP39_WORDS.indexOf(word.toLowerCase().trim());
      if (index === -1) return false;
      for (let j = 10; j >= 0; j--) bits.push((index >> j) & 1);
    }
    const entropyBits = bits.slice(0, 128);
    const providedChecksumBits = bits.slice(128);
    const entropy = new Uint8Array(16);
    for (let i = 0; i < 16; i++) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | entropyBits[i * 8 + j];
      entropy[i] = byte;
    }
    const hashBuffer = await crypto.subtle.digest("SHA-256", entropy);
    const hashArray = new Uint8Array(hashBuffer);
    const calculatedChecksum = hashArray[0] >> 4;
    let providedChecksum = 0;
    for (let j = 0; j < 4; j++) providedChecksum = (providedChecksum << 1) | providedChecksumBits[j];
    return calculatedChecksum === providedChecksum;
  } catch (e) { return false; }
}

export function formatRecoveryPhrase(words: string[]): string {
  return words.join(' ').toLowerCase().trim();
}
