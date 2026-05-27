import { useState, useCallback } from "react";
import { Copy, RefreshCw, Check } from "lucide-react";

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const generatePassword = useCallback(() => {
    let chars = "";
    if (uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (lowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (numbers) chars += "0123456789";
    if (symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

    if (!chars) {
      setPassword("⚠ اختر خياراً واحداً على الأقل");
      return;
    }

    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    const result = Array.from(array, (x) => chars[x % chars.length]).join("");
    setPassword(result);
    setCopied(false);
  }, [length, uppercase, lowercase, numbers, symbols]);

  const copyToClipboard = async () => {
    if (password && !password.startsWith("⚠")) {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getStrength = () => {
    let score = 0;
    if (uppercase) score++;
    if (lowercase) score++;
    if (numbers) score++;
    if (symbols) score++;
    if (length >= 12) score++;
    if (length >= 20) score++;
    if (score <= 2) return { label: "ضعيفة", color: "#EF4444", width: "33%" };
    if (score <= 4) return { label: "متوسطة", color: "#F59E0B", width: "66%" };
    return { label: "قوية جداً", color: "#10B981", width: "100%" };
  };

  const strength = getStrength();

  const ToggleOption = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: boolean;
    onChange: (v: boolean) => void;
  }) => (
    <div className="flex items-center justify-between" dir="rtl">
      <span className="text-sm text-gray-400">{label}</span>
      <div className="flex gap-1">
        <button
          onClick={() => onChange(true)}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            value
              ? "bg-[#6C63FF]/20 text-[#6C63FF] border border-[#6C63FF]/40"
              : "bg-white/5 text-gray-500 border border-white/10"
          }`}
        >
          نعم
        </button>
        <button
          onClick={() => onChange(false)}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            !value
              ? "bg-red-500/20 text-red-400 border border-red-500/40"
              : "bg-white/5 text-gray-500 border border-white/10"
          }`}
        >
          لا
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="space-y-3 bg-white/[0.02] rounded-xl p-4 border border-white/[0.06]">
        <ToggleOption label="حروف كبيرة (A-Z)" value={uppercase} onChange={setUppercase} />
        <ToggleOption label="حروف صغيرة (a-z)" value={lowercase} onChange={setLowercase} />
        <ToggleOption label="أرقام (0-9)" value={numbers} onChange={setNumbers} />
        <ToggleOption label="رموز (!@#$)" value={symbols} onChange={setSymbols} />
      </div>

      <div className="space-y-2" dir="rtl">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">طول كلمة المرور</span>
          <span className="text-[#6C63FF] font-mono font-bold">{length}</span>
        </div>
        <input
          type="range"
          min={4}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to left, #6C63FF ${((length - 4) / 60) * 100}%, rgba(255,255,255,0.1) ${((length - 4) / 60) * 100}%)`,
          }}
        />
      </div>

      <div className="space-y-1" dir="rtl">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">مستوى الأمان</span>
          <span style={{ color: strength.color }}>{strength.label}</span>
        </div>
        <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: strength.width, backgroundColor: strength.color }}
          />
        </div>
      </div>

      <button
        onClick={generatePassword}
        className="w-full py-3 rounded-xl font-semibold text-sm bg-[#6C63FF] hover:bg-[#5B54E6] text-white transition-all flex items-center justify-center gap-2"
      >
        <RefreshCw size={16} />
        توليد كلمة المرور
      </button>

      {password && (
        <div className="relative group">
          <div className="bg-black/40 border border-white/[0.08] rounded-xl p-4 font-mono text-sm text-[#6C63FF] break-all pr-12 text-left" dir="ltr">
            {password}
          </div>
          <button
            onClick={copyToClipboard}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} className="text-gray-400" />}
          </button>
        </div>
      )}
    </div>
  );
}
