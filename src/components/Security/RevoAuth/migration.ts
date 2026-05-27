import { MigrationPayload } from './migration.proto';

export interface MigrationAccount {
  issuer: string;
  label: string;
  secret: string;
  algorithm?: string;
  digits?: number;
  type?: string;
}

/**
 * فك تشفير روابط هجرة Google Authenticator (Protobuf)
 * مع حماية ضد نصوص "القنابل التخزينية" (Storage Quota Bomb)
 */
export function parseMigrationURI(uri: string): { accounts: MigrationAccount[] } {
  const url = new URL(uri);
  const data = url.searchParams.get('data');
  if (!data) throw new Error('No data in URI');

  // معالجة الـ Padding المفقود في روابط جوجل (Url-Safe Base64)
  const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4;
  const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
  
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  const payload = MigrationPayload.decode(bytes);
  
  const accounts: MigrationAccount[] = payload.otpParameters.map(p => {
    // حماية الخصوصية والمساحة: تقليم النصوص الطويلة جداً لمنع Storage Quota Bomb
    const sanitize = (str: string | null | undefined) => {
      const s = str || '';
      return s.length > 100 ? s.substring(0, 100) : s;
    };

    return {
      issuer: sanitize(p.issuer),
      label: sanitize(p.name),
      secret: b32Encode(p.secret), // تحويل السر من Byte Array إلى Base32
      algorithm: ['UNSPECIFIED', 'SHA1', 'SHA256', 'SHA512', 'MD5'][p.algorithm] || 'SHA1',
      digits: p.digits === 1 ? 6 : 8,
      type: p.type === 1 ? 'totp' : 'hotp'
    };
  });

  return { accounts };
}

// دالة مساعدة لتحويل Uint8Array إلى Base32 (متطلب لـ OTPAuth)
function b32Encode(bytes: Uint8Array): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += alphabet[(value << (5 - bits)) & 31];
  return output;
}
