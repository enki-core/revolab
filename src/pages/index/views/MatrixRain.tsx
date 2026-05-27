import React, { useEffect, useRef } from "react";

export default function MatrixRain({ settings }: { settings?: any }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (settings?.matrixRain === false) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = settings?.matrixSymbols ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()~+<>'.split('') : '010101100101001011'.split('');
    const fontSize = 14;
    let drops: number[] = [];

    // تتبع حركة الماوس لإنشاء التفاعل
    let mouseX = -1000;
    let mouseY = -1000;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const columns = Math.floor(canvas.width / fontSize);
      if (drops.length > columns) {
        drops.length = columns;
      } else {
        // إضافة قطرات جديدة لتغطية الشاشة إذا تم تكبيرها بدون مسح القديمة
        while (drops.length < columns) drops.push(Math.random() * canvas.height);
      }
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // دالة لتحويل اللون السداسي (Hex) إلى RGB لتسهيل التحكم بالشفافية
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '16, 185, 129';
    };
    const isLight = settings?.theme === 'light';
    const baseColorRgb = isLight ? '0, 0, 0' : hexToRgb(settings?.matrixColor || '#10B981');

    let animationFrameId: number;
    let lastTime = 0;
    const fpsInterval = settings?.matrixSpeed || 33;

    const draw = () => {
      ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.1)' : 'rgba(5, 5, 7, 0.1)'; // زيادة سرعة مسح الأثر لتقليل التلوث
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px monospace`;
      const maxDistSq = 180 * 180; // الحساب المسبق للمربع لتجنب الجذور التربيعية المكلفة
      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const charX = i * fontSize;
        const charY = drops[i] * fontSize;
        
        const baseOpacity = isLight ? 0.01 : 0.03;
        let opacity = baseOpacity;

        // خدعة الأداء: مقارنة المربعات بدلاً من حساب الجذر التربيعي لآلاف العناصر
        const dx = charX - mouseX;
        const dy = charY - mouseY;
        const distSq = dx * dx + dy * dy;
        if (distSq < maxDistSq) {
          const glowStrength = isLight ? 0.04 : 0.8;
          opacity = baseOpacity + (1 - Math.sqrt(distSq) / 180) * glowStrength;
        }
        
        ctx.fillStyle = `rgba(${baseColorRgb}, ${opacity})`;
        ctx.fillText(text, charX, charY);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };

    const renderLoop = (time: number) => {
      if (time - lastTime > fpsInterval) {
        draw();
        lastTime = time;
      }
      animationFrameId = requestAnimationFrame(renderLoop);
    };
    animationFrameId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [settings?.matrixRain, settings?.theme, settings?.matrixSpeed, settings?.matrixSymbols, settings?.matrixColor]);

  if (settings?.matrixRain === false) return null;
  // إزالة Opacity الثابتة واستخدام قناع (Mask) لتلاشي الأطراف
  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" style={{ maskImage: 'radial-gradient(ellipse at center, black 10%, transparent 85%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 10%, transparent 85%)' }} />;
}
