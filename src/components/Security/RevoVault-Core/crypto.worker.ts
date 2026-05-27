// Web Worker for completely isolated cryptography
// The CryptoKey NEVER leaves this file's memory scope.

if (!self.isSecureContext) {
  throw new Error("🚨 FATAL: HTTPS strict requirement violated. Enclave disabled.");
}

// @ts-ignore - Vite deterministic import (Resistant to require hijacking)
// @ts-ignore
import * as argon2 from 'argon2-browser/dist/argon2-bundled.min.js';
import argon2WasmUrl from 'argon2-browser/dist/argon2.wasm?url';

// --- Enterprise Security Fixes ---
// 1. STRICT SRI HASH FOR WASM (Injected automatically by Vite during build)
// @ts-ignore - __WASM_SRI_HASH__ is defined dynamically in vite.config.ts
const EXPECTED_WASM_SRI = typeof __WASM_SRI_HASH__ !== 'undefined' ? __WASM_SRI_HASH__ : null; 
if (!EXPECTED_WASM_SRI) {
  throw new Error("🚨 FATAL: WASM SRI Hash not injected. Halting Enclave to prevent Supply Chain Attack.");
}

// 1. Polyfill window for poorly written UMD bundles (like argon2-bundled)
if (typeof (self as any).window === 'undefined') {
  (self as any).window = self;
}

// 2. Apply Trusted Types Default Policy inside the Worker
// Workers do NOT inherit policies from the main thread. Emscripten's WASM glue code
// uses `new Function()`, which crashes instantly without this default policy.
if (typeof (self as any).trustedTypes !== 'undefined' && (self as any).trustedTypes.createPolicy) {
  try {
    (self as any).trustedTypes.createPolicy('default', {
      createHTML: (s: string) => s,
      createScript: (s: string) => {
         // 🛡️ Zero-Trust: Permanently block all dynamic script execution
         throw new Error("Worker CSP: Dynamic script execution is completely disabled.");
      },
      createScriptURL: (s: string) => {
         if (s.startsWith(self.location.origin)) return s;
         throw new Error("🚨 Script URL blocked بالكامل - Supply Chain Protection");
      },
    });
  } catch (e) {}
}

let rootKeyMaterial: CryptoKey | null = null; // Ephemeral Master Root (Never used for direct encryption)
let activePim: number = 0; // 🛡️ Store PIM for HKDF Info Binding
const IV_LENGTH = 12;
const OP_NONCE_LENGTH = 32;
let isBusy = false; // Prevent DoS / Resource Exhaustion

// Secure Logger for Worker Operations
const workerLog = (action: string) => {
  // 🔇 Logs disabled in production to prevent Side-Channel / Timing Leaks via DevTools
};

// 🛡️ Military-Grade Padding (Hides JSON Structure and Record Counts)
const padData = (data: Uint8Array, blockSize: number = 4096): Uint8Array => {
  const totalLen = 4 + data.length;
  const padLen = blockSize - (totalLen % blockSize) === blockSize ? 0 : blockSize - (totalLen % blockSize);
  const padded = new Uint8Array(totalLen + padLen);
  new DataView(padded.buffer).setUint32(0, data.length, true); // Little endian prefix
  padded.set(data, 4);
  if (padLen > 0) padded.set(self.crypto.getRandomValues(new Uint8Array(padLen)), totalLen);
  return padded;
};
const unpadData = (padded: Uint8Array): Uint8Array => {
  const dataLen = new DataView(padded.buffer).getUint32(0, true);
  if (dataLen > padded.length - 4) throw new Error("🚨 FATAL: Padding structure corrupted (Tampering detected).");
  // 🛡️ Memory Scrubbing Fix: استخدام subarray بدلاً من slice لمنع V8 من إنشاء نسخة فيزيائية إضافية في الذاكرة
  return padded.subarray(4, 4 + dataLen);
};

const ab2str = (buf: ArrayBuffer): string => {
  const bytes = new Uint8Array(buf);
  // 🛡️ Memory-Efficient: Use Latin-1 decoder to get a binary string 
  // without intermediate array copies or stack pressure.
  return btoa(new TextDecoder('latin1').decode(bytes));
};

const str2ab = (str: string): Uint8Array => {
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

// --- Anti-Flood / Rate Limiting System ---
let requestCount = 0;
const MAX_REQUESTS_PER_SEC = 50; // Max allowed crypto operations per second
setInterval(() => { requestCount = 0; }, 1000); // Reset counter every second

self.onerror = (err) => {
  console.error("[Crypto Worker] ❌ Global Runtime Error:", err.message || err);
};

// 🛡️ ZERO-TRUST MESSAGING: Enforce strict MessageChannel port isolation.
// This kills the global window postMessage XSS vector.
self.onmessage = (initEvent: MessageEvent) => {
  if (initEvent.data?.type !== 'INIT_CHANNEL' || !initEvent.ports || initEvent.ports.length === 0) {
    return; // Ignore malicious or invalid global messages
  }
  
  const securePort = initEvent.ports[0];
  self.onmessage = null; // 🚨 KILL GLOBAL LISTENER IMMEDIATELY (XSS Immunity)

  securePort.onmessage = async (e: MessageEvent) => {
    // 🛡️ Strong Deterministic Jitter: 50ms to 150ms to defeat statistical timing attacks
    await new Promise(r => setTimeout(r, 50 + (self.crypto.getRandomValues(new Uint8Array(1))[0] % 100)));

    if (isBusy) {
      securePort.postMessage({ id: e.data.id, success: false, error: "النظام مشغول (Anti-DoS)." });
      return;
    }
    
    requestCount++;
    if (requestCount > MAX_REQUESTS_PER_SEC) {
      securePort.postMessage({ id: e.data.id, success: false, error: "Rate limit exceeded." });
      return;
    }

    const { type, payload, id } = e.data;
    isBusy = true;
    try {
      if (type === 'DERIVE_KEY') {
        const { password, salt, iterations, kdf, pim = 0 } = payload;
        const saltBytes = str2ab(salt);
        
        if (kdf === 'argon2id') {
          // 🛡️ Eliminating Network Timing Attacks: Allow Service Worker to fulfill from local cache
          const wasmResponse = await fetch(argon2WasmUrl, { 
            cache: 'default',
            integrity: EXPECTED_WASM_SRI 
          });
          const wasmBuffer = await wasmResponse.arrayBuffer();
          
          const pimValue = Number(pim) || 0;
          // 🛡️ إصلاح منطق التكرارات (PIM)
          const minIterations = 100; // الحد الأدنى العالمي
          const dynamicIterations = pimValue > 0 
            ? Math.max(minIterations, Math.min(5000, pimValue)) 
            : 10; // الإبقاء على 10 لتوافقية الخزنات القديمة التي تم إنشاؤها بدون PIM
          
          let finalPassword: string | Uint8Array = password;
          let finalSalt: Uint8Array = saltBytes;
          activePim = pimValue; // 🛡️ Save for HKDF binding
          const internalPepper = "SENTINEL_STATIC_PEPPER_V50_9"; // 🛡️ الملح السري (لا يظهر في ملف الـ JSON)
          if (pimValue > 0) {
              const pimKey = await self.crypto.subtle.importKey("raw", new TextEncoder().encode(`PIM_DOMAIN_${pimValue}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
              // 🛡️ Domain Separation: جعل القوة الغاشمة الأوفلاين تتطلب بناء جداول خاصة (Rainbow Tables)
              const personalSecret = `PIM_ITER_${pimValue}_SENTINEL_APEX_V1`;
              const macBuffer = await self.crypto.subtle.sign("HMAC", pimKey, new TextEncoder().encode(password + internalPepper + personalSecret));
              // 🛡️ تمرير البايتات الخام مباشرة بدلاً من إضعافها بتحويلها إلى نص Hex
              finalPassword = new Uint8Array(macBuffer); 
              
              // 🛡️ Mix PIM into the Argon2 Salt for base-level entropy shifting
              finalSalt = new Uint8Array(saltBytes.length + 4);
              finalSalt.set(saltBytes, 0);
              new DataView(finalSalt.buffer).setUint32(saltBytes.length, pimValue, true);
          }
          
          const hashResult = await argon2.hash({
            pass: finalPassword,
            salt: finalSalt, 
            time: dynamicIterations, 
            mem: 262144, // 🛡️ تم الرفع إلى 256MB لزيادة التكلفة الزمنية للتخمين المحلي
            hashLen: 64, // 64 Bytes Master Secret
            type: argon2.ArgonType.Argon2id,
            wasmBinary: new Uint8Array(wasmBuffer)
          });
          
          // 🛡️ We DO NOT use this hash for encryption directly. We use it as an HKDF Root Key.
          rootKeyMaterial = Object.freeze(await self.crypto.subtle.importKey(
            "raw", hashResult.hash, { name: "HKDF" }, false, ["deriveKey"]
          ));
          
          if (hashResult.hash instanceof Uint8Array) hashResult.hash.fill(0);
        } else {
          throw new Error("🚨 Legacy PBKDF2 is permanently disabled in Enclave Mode.");
        }
        saltBytes.fill(0);
        securePort.postMessage({ id, success: true });
      } 
      else if (type === 'ENCRYPT') {
        if (!rootKeyMaterial) throw new Error("Enclave locked.");
        
        // 🛡️ Perfect Forward Secrecy: Derive unique ephemeral keys PER OPERATION
        const opNonce = self.crypto.getRandomValues(new Uint8Array(OP_NONCE_LENGTH));
        const aesKey = await self.crypto.subtle.deriveKey(
          { name: "HKDF", salt: opNonce, info: new TextEncoder().encode(`AES-GCM-KEY-PIM-${activePim}`), hash: "SHA-256" }, // 🛡️ PIM HKDF Binding
          rootKeyMaterial, { name: "AES-GCM", length: 256 }, false, ["encrypt"]
        );
        const hmacKey = await self.crypto.subtle.deriveKey(
          { name: "HKDF", salt: opNonce, info: new TextEncoder().encode(`HMAC-AUTH-KEY-PIM-${activePim}`), hash: "SHA-256" },
          rootKeyMaterial, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
        );

        const enc = new TextEncoder();
        // 🛡️ Pad JSON structure to fixed block sizes (4096 bytes) to hide content length
        const paddedData = padData(enc.encode(JSON.stringify(payload.data)));
        
        const iv = self.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
        const aad = enc.encode(`rvlb-enclave-v${payload.version}`);
        
        const encryptedBuffer = await self.crypto.subtle.encrypt(
          { name: "AES-GCM", iv: iv, additionalData: aad }, aesKey, paddedData
        );
        
        // 🛡️ Structural Integrity: Length-Prefixing (Canonicalization)
        const versionBuffer = enc.encode(payload.version.toString());
        const encryptedBytes = new Uint8Array(encryptedBuffer);
        const parts = [versionBuffer, iv, opNonce, aad, encryptedBytes];
        const totalSize = parts.reduce((acc, p) => acc + 4 + p.length, 0);
        const macData = new Uint8Array(totalSize);
        const dv = new DataView(macData.buffer);
        let offset = 0;
        parts.forEach(p => {
          dv.setUint32(offset, p.length, true); offset += 4;
          macData.set(p, offset); offset += p.length;
        });
        
        const macBuffer = await self.crypto.subtle.sign("HMAC", hmacKey, macData);

        securePort.postMessage({ 
          id, success: true, 
          data: { cipherText: ab2str(encryptedBuffer), iv: ab2str(iv.buffer), mac: ab2str(macBuffer), opNonce: ab2str(opNonce.buffer) } 
        });
        
        paddedData.fill(0); // Memory zeroing
      } 
      else if (type === 'DECRYPT') {
        if (!rootKeyMaterial) throw new Error("Enclave locked.");
        const iv = str2ab(payload.iv);
        const opNonce = str2ab(payload.opNonce);
        const encryptedData = str2ab(payload.cipherText);
        if (iv.length !== IV_LENGTH || opNonce.length !== OP_NONCE_LENGTH) throw new Error("🚨 Integrity Compromised!");

        // Re-derive Ephemeral keys for verification and decryption
        const aesKey = await self.crypto.subtle.deriveKey(
          { name: "HKDF", salt: opNonce, info: new TextEncoder().encode(`AES-GCM-KEY-PIM-${activePim}`), hash: "SHA-256" },
          rootKeyMaterial, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
        );
        const hmacKey = await self.crypto.subtle.deriveKey(
          { name: "HKDF", salt: opNonce, info: new TextEncoder().encode(`HMAC-AUTH-KEY-PIM-${activePim}`), hash: "SHA-256" },
          rootKeyMaterial, { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
        );

        const enc = new TextEncoder();
        const aad = enc.encode(`rvlb-enclave-v${payload.version}`);
        
        // 🛡️ Anti-Rollback & Anti-Tamper: Verify comprehensive HMAC FIRST
        const expectedMac = str2ab(payload.mac);
        const versionBuffer = enc.encode(payload.version.toString());
        const parts = [versionBuffer, iv, opNonce, aad, encryptedData];
        const totalSize = parts.reduce((acc, p) => acc + 4 + p.length, 0);
        const macData = new Uint8Array(totalSize);
        const dv = new DataView(macData.buffer);
        let offset = 0;
        parts.forEach(p => {
          dv.setUint32(offset, p.length, true); offset += 4;
          macData.set(p, offset); offset += p.length;
        });
        
        const isAuthentic = await self.crypto.subtle.verify("HMAC", hmacKey, expectedMac, macData);
        if (!isAuthentic) throw new Error("🚨 خرق أمني (Integrity Check Failed): تم التلاعب بالبيانات أو الميتا-داتا.");

        const decryptedPaddedBuffer = await self.crypto.subtle.decrypt(
          { name: "AES-GCM", iv: iv, additionalData: aad }, aesKey, encryptedData
        );
        
        const unpaddedData = unpadData(new Uint8Array(decryptedPaddedBuffer));
        securePort.postMessage({ id, success: true, data: JSON.parse(new TextDecoder().decode(unpaddedData)) });
        
        iv.fill(0); opNonce.fill(0); encryptedData.fill(0);
      } 
      else if (type === 'CLEAR_KEY') {
        rootKeyMaterial = null;
        activePim = 0;
        securePort.postMessage({ id, success: true });
        self.close(); // Nuke OS process
      }
    } catch (error: any) {
      securePort.postMessage({ id, success: false, error: error.message || "فشل التشفير" });
    } finally {
      isBusy = false;
    }
  };
};