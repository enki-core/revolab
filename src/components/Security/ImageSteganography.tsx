import { useState, useRef } from "react";
import { Image, EyeOff, Eye, Download } from "lucide-react";

export default function ImageSteganography() {
  const [mode, setMode] = useState<"hide" | "extract">("hide");
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [message, setMessage] = useState("");
  const [extractedMessage, setExtractedMessage] = useState("");
  const [status, setStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        setImage(img);
        setImagePreview(ev.target?.result as string);
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const hideMessage = () => {
    if (!image || !message) {
      setStatus("⚠ Please upload an image and enter a message");
      return;
    }

    const canvas = canvasRef.current!;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Encode message length + message as binary
    const binaryMsg =
      message
        .split("")
        .map((c) => c.charCodeAt(0).toString(2).padStart(16, "0"))
        .join("") + "0000000000000000"; // null terminator (16 bits)

    if (binaryMsg.length > data.length) {
      setStatus("❌ Message too long for this image");
      return;
    }

    // Hide in LSB of red channel
    for (let i = 0; i < binaryMsg.length; i++) {
      const pixelIndex = i * 4; // red channel
      data[pixelIndex] = (data[pixelIndex] & 0xfe) | parseInt(binaryMsg[i]);
    }

    ctx.putImageData(imageData, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "stego-image.png";
        a.click();
        URL.revokeObjectURL(url);
        setStatus("✅ Message hidden! Image downloaded.");
      }
    }, "image/png");
  };

  const extractMessage = () => {
    if (!image) {
      setStatus("⚠ Please upload a stego image");
      return;
    }

    const canvas = canvasRef.current!;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    let binary = "";
    let result = "";

    for (let i = 0; i < data.length / 4; i++) {
      binary += (data[i * 4] & 1).toString();

      if (binary.length % 16 === 0) {
        const charCode = parseInt(binary.slice(-16), 2);
        if (charCode === 0) break; // null terminator
        result += String.fromCharCode(charCode);
      }
    }

    setExtractedMessage(result || "No hidden message found");
    setStatus("✅ Extraction complete");
  };

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} className="hidden" />

      {/* Mode Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => { setMode("hide"); setExtractedMessage(""); setStatus(""); }}
          className={`flex-1 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            mode === "hide"
              ? "bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40"
              : "bg-white/5 text-gray-500 border border-white/10"
          }`}
        >
          <EyeOff size={14} /> Hide Message
        </button>
        <button
          onClick={() => { setMode("extract"); setStatus(""); }}
          className={`flex-1 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
            mode === "extract"
              ? "bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40"
              : "bg-white/5 text-gray-500 border border-white/10"
          }`}
        >
          <Eye size={14} /> Extract Message
        </button>
      </div>

      {/* Image Upload */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-white/[0.1] rounded-xl p-4 text-center cursor-pointer hover:border-[#10B981]/40 transition-colors"
      >
        {imagePreview ? (
          <img src={imagePreview} alt="Preview" className="max-h-32 mx-auto rounded-lg" />
        ) : (
          <>
            <Image size={24} className="mx-auto mb-2 text-gray-500" />
            <p className="text-sm text-gray-400">Upload an image (PNG recommended)</p>
          </>
        )}
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
      </div>

      {/* Message Input (Hide mode) */}
      {mode === "hide" && (
        <textarea
          placeholder="Enter secret message to hide..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          className="w-full bg-black/40 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-[#10B981]/40 resize-none"
        />
      )}

      {/* Action Button */}
      <button
        onClick={mode === "hide" ? hideMessage : extractMessage}
        className="w-full py-3 rounded-xl font-semibold text-sm bg-[#10B981] hover:bg-[#0D9668] text-white transition-all flex items-center justify-center gap-2"
      >
        {mode === "hide" ? (
          <>
            <Download size={16} /> Hide & Download
          </>
        ) : (
          <>
            <Eye size={16} /> Extract Message
          </>
        )}
      </button>

      {/* Extracted Message */}
      {mode === "extract" && extractedMessage && (
        <div className="bg-black/40 border border-[#10B981]/20 rounded-xl p-4">
          <p className="text-xs text-[#10B981] mb-1">Extracted Message:</p>
          <p className="text-sm text-gray-200 break-all">{extractedMessage}</p>
        </div>
      )}

      {/* Status */}
      {status && <p className="text-xs text-center text-gray-400">{status}</p>}
    </div>
  );
}
