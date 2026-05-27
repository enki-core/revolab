// Web Worker لعمليات التشفير الثقيلة (PBKDF2)
// تم تحسين الأمان لمنع تلوث مفاتيح الجلسة (Session Pollution) وتلف الخزنات

let cachedKey: CryptoKey | null = null;
let cachedMasterSecret: string | null = null;
let cachedSaltB64: string | null = null;

const PBKDF2_ITERATIONS = 600000;

/**
 * تحويل آمن للمصفوفة إلى نص Base64 لمنع RangeError في المصفوفات الضخمة
 */
function uint8ArrayToB64(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * تحويل آمن لنص Base64 إلى مصفوفة بايتات دون استهلاك الذاكرة (No OOM)
 */
function b64ToUint8Array(b64: string): Uint8Array {
  const binString = atob(b64);
  const len = binString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binString.charCodeAt(i);
  }
  return bytes;
}

async function deriveKeyInternal(masterSecret: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(masterSecret),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

self.onmessage = async (e: MessageEvent) => {
  const { id, type, payload } = e.data;

  try {
    if (type === "UNLOCK") {
      const { masterSecret, saltB64, testBundle } = payload;
      const salt = b64ToUint8Array(saltB64);

      // 1. اشتقاق المفتاح في متغير مؤقت (Temp Key)
      const potentialKey = await deriveKeyInternal(masterSecret, salt);

      // 2. التحقق من صحة المفتاح أولاً (إلزامي إذا تم توفير حزمة اختبار)
      if (testBundle) {
        const { ciphertext, iv } = testBundle;
        const data = b64ToUint8Array(ciphertext);
        const ivArr = b64ToUint8Array(iv);
        try {
          await crypto.subtle.decrypt({ name: "AES-GCM", iv: ivArr }, potentialKey, data);
        } catch (e) {
          throw new Error("INVALID_PASSWORD");
        }
      } else if (cachedKey) {
        // حماية: إذا كنا نحاول تحديث المفتاح (Step-up) ولم نوفر حزمة اختبار، نرفض لعدم إمكانية التحقق
        throw new Error("VERIFICATION_REQUIRED");
      }

      // 3. التعيين فقط بعد النجاح المطلق لمنع تلوث الجلسة بمفاتيح خاطئة
      cachedKey = potentialKey;
      cachedMasterSecret = masterSecret;
      cachedSaltB64 = saltB64;

      self.postMessage({ id, result: "SUCCESS" });
      return;
    }

    if (type === "ENCRYPT") {
      const { text, secret, isVaultSave, saltB64: saltFromPayload } = payload;
      const encoder = new TextEncoder();
      const data = encoder.encode(text);

      let key: CryptoKey;
      let currentSaltB64 = saltFromPayload || cachedSaltB64;

      if (isVaultSave && cachedKey && secret === cachedMasterSecret) {
        key = cachedKey;
      } else {
        if (!currentSaltB64) throw new Error("Salt is missing");
        key = await deriveKeyInternal(secret, b64ToUint8Array(currentSaltB64));
      }

      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);

      self.postMessage({
        id, result: {
          ciphertext: uint8ArrayToB64(new Uint8Array(encrypted)),
          iv: uint8ArrayToB64(iv),
          salt: currentSaltB64,
        }
      });
    }

    else if (type === "DECRYPT") {
      const { bundle, secret } = payload;
      const { ciphertext, iv, salt } = bundle;

      const data = b64ToUint8Array(ciphertext);
      const ivArr = b64ToUint8Array(iv);
      const saltArr = b64ToUint8Array(salt);

      let key: CryptoKey;
      if (cachedKey && secret === cachedMasterSecret) {
        key = cachedKey;
      } else {
        key = await deriveKeyInternal(secret, saltArr);
      }

      const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: ivArr }, key, data);
      self.postMessage({ id, result: new TextDecoder().decode(decrypted) });
    }

    else if (type === "PURGE") {
      cachedKey = null; cachedMasterSecret = null; cachedSaltB64 = null;
      self.postMessage({ id, result: "PURGED" });
    }
  } catch (err: any) {
    self.postMessage({ id, error: err.name === "OperationError" ? "INVALID_PASSWORD" : err.message });
  }
};
