import { useState, useRef } from "react";
import { Upload, Lock, Unlock, Download } from "lucide-react";

export default function RevoEncryption() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const deriveKey = async (password: string, salt: Uint8Array) => {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  };

  const encryptFile = async () => {
    if (!file || !password) {
      setStatus("⚠ Please select a file and enter a password");
      return;
    }
    setProcessing(true);
    setStatus("Encrypting...");

    try {
      const data = await file.arrayBuffer();
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(password, salt);
      const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);

      // Store original filename
      const encoder = new TextEncoder();
      const nameBytes = encoder.encode(file.name);
      const nameLen = new Uint8Array([nameBytes.length]);

      // Format: [salt(16)] [iv(12)] [nameLen(1)] [name(N)] [encrypted]
      const blob = new Blob([salt, iv, nameLen, nameBytes, encrypted]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${file.name}.revo`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("✅ File encrypted and downloaded as .revo");
    } catch {
      setStatus("❌ Encryption failed");
    }
    setProcessing(false);
  };

  const decryptFile = async () => {
    if (!file || !password) {
      setStatus("⚠ Please select a .revo file and enter the password");
      return;
    }
    setProcessing(true);
    setStatus("Decrypting...");

    try {
      const data = await file.arrayBuffer();
      const bytes = new Uint8Array(data);
      const salt = bytes.slice(0, 16);
      const iv = bytes.slice(16, 28);
      const nameLen = bytes[28];
      const nameBytes = bytes.slice(29, 29 + nameLen);
      const originalName = new TextDecoder().decode(nameBytes);
      const encrypted = bytes.slice(29 + nameLen);

      const key = await deriveKey(password, salt);
      const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, encrypted);

      const blob = new Blob([decrypted]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = originalName;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("✅ File decrypted successfully");
    } catch {
      setStatus("❌ Decryption failed — wrong password or corrupted file");
    }
    setProcessing(false);
  };

  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setMode("encrypt")}
          className={`flex-1 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            mode === "encrypt"
              ? "bg-[#6C63FF]/20 text-[#6C63FF] border border-[#6C63FF]/40"
              : "bg-white/5 text-gray-500 border border-white/10"
          }`}
        >
          <Lock size={14} /> Encrypt
        </button>
        <button
          onClick={() => setMode("decrypt")}
          className={`flex-1 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            mode === "decrypt"
              ? "bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40"
              : "bg-white/5 text-gray-500 border border-white/10"
          }`}
        >
          <Unlock size={14} /> Decrypt
        </button>
      </div>

      {/* File Upload */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-white/[0.1] rounded-xl p-6 text-center cursor-pointer hover:border-[#6C63FF]/40 transition-colors"
      >
        <Upload size={24} className="mx-auto mb-2 text-gray-500" />
        <p className="text-sm text-gray-400">
          {file ? file.name : mode === "encrypt" ? "Drop any file to encrypt" : "Drop a .revo file to decrypt"}
        </p>
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
      </div>

      {/* Password */}
      <input
        type="password"
        placeholder="Enter encryption password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full bg-black/40 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-[#6C63FF]/40"
      />

      {/* Action Button */}
      <button
        onClick={mode === "encrypt" ? encryptFile : decryptFile}
        disabled={processing}
        className={`w-full py-3 rounded-xl font-semibold text-sm text-white transition-all flex items-center justify-center gap-2 ${
          processing ? "opacity-50 cursor-not-allowed" : ""
        } ${mode === "encrypt" ? "bg-[#6C63FF] hover:bg-[#5B54E6]" : "bg-[#10B981] hover:bg-[#0D9668]"}`}
      >
        <Download size={16} />
        {processing ? "Processing..." : mode === "encrypt" ? "Encrypt & Download .revo" : "Decrypt & Download"}
      </button>

      {/* Status */}
      {status && (
        <p className="text-xs text-center text-gray-400">{status}</p>
      )}
    </div>
  );
}
