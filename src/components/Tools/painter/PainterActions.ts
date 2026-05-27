import { SceneObject } from './types';
import { escapeXML } from './PainterUtils';

export const actionClearCanvas = (
  staticCanvasRef: React.RefObject<HTMLCanvasElement>,
  activeCanvasRef: React.RefObject<HTMLCanvasElement>,
  setHistory: (h: any) => void,
  setHistoryStep: (s: any) => void,
  historyStep: number,
  history: SceneObject[][],
  shouldSave = true
) => {
  [staticCanvasRef, activeCanvasRef].forEach(ref => {
    const ctx = ref.current?.getContext('2d');
    if (ctx && ref.current) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ref.current.width, ref.current.height); ctx.restore(); }
  });
  if (shouldSave) {
    setHistory([[]]); setHistoryStep(0);
  }
};

/**
 * تغيير ترتيب الكائن المحدد داخل طبقات الرسم (Z-Index)
 */
export const actionChangeZIndex = (
  selectedId: string | null,
  history: SceneObject[][],
  historyStep: number,
  setHistory: (h: any) => void,
  setHistoryStep: (s: any) => void,
  type: 'front' | 'back' | 'forward' | 'backward'
) => {
  if (!selectedId || historyStep < 0 || !history[historyStep]) return;
  const currentSnapshot = [...history[historyStep]];
  const idx = currentSnapshot.findIndex(obj => obj.id === selectedId);
  if (idx === -1) return;

  const [obj] = currentSnapshot.splice(idx, 1);
  if (type === 'front') currentSnapshot.push(obj);
  else if (type === 'back') currentSnapshot.unshift(obj);
  else if (type === 'forward') currentSnapshot.splice(Math.min(idx + 1, currentSnapshot.length), 0, obj);
  else if (type === 'backward') currentSnapshot.splice(Math.max(idx - 1, 0), 0, obj);

  setHistory([...history.slice(0, historyStep + 1), currentSnapshot]);
  setHistoryStep(historyStep + 1);
};

export const actionSaveImage = (
  staticCanvasRef: React.RefObject<HTMLCanvasElement>,
  activeCanvasRef: React.RefObject<HTMLCanvasElement>,
  isLight: boolean
) => {
  const sCanvas = staticCanvasRef.current;
  const aCanvas = activeCanvasRef.current;
  if (!sCanvas) return;
  const dpr = window.devicePixelRatio || 1;
  const logicalWidth = sCanvas.width / dpr;
  const logicalHeight = sCanvas.height / dpr;
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = logicalWidth;
  tempCanvas.height = logicalHeight;
  const ctx = tempCanvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isLight ? '#ffffff' : '#161621'; 
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);
    ctx.drawImage(sCanvas, 0, 0, sCanvas.width, sCanvas.height, 0, 0, logicalWidth, logicalHeight);
    if (aCanvas) {
      ctx.drawImage(aCanvas, 0, 0, aCanvas.width, aCanvas.height, 0, 0, logicalWidth, logicalHeight);
    }
    const a = document.createElement('a');
    a.href = tempCanvas.toDataURL('image/png');
    a.download = 'revo-artwork.png';
    a.click();
  }
};

/**
 * تصدير اللوحة بصيغة SVG بشكل آمن
 */
export const actionExportSVG = (history: SceneObject[], width: number, height: number) => {
  if (history.length === 0) return;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  history.forEach(o => {
    const ox1 = Math.min(o.x, o.x + o.width), oy1 = Math.min(o.y, o.y + o.height), ox2 = Math.max(o.x, o.x + o.width), oy2 = Math.max(o.y, o.y + o.height);
    if (ox1 < minX) minX = ox1;
    if (oy1 < minY) minY = oy1;
    if (ox2 > maxX) maxX = ox2;
    if (oy2 > maxY) maxY = oy2;
  });
  if (minX === Infinity) { minX = 0; minY = 0; maxX = width; maxY = height; }
  
  const pad = 20;
  minX -= pad; minY -= pad; maxX += pad; maxY += pad;
  const vbW = maxX - minX, vbH = maxY - minY;

  let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${vbW}" height="${vbH}" viewBox="${minX} ${minY} ${vbW} ${vbH}">`;
  
  history.forEach(obj => {
    let fill = obj.fillColor && obj.fillColor !== 'transparent' ? obj.fillColor : 'none';
    const cx = obj.x + obj.width / 2;
    const cy = obj.y + obj.height / 2;
    const transform = obj.angle ? ` transform="rotate(${obj.angle * 180 / Math.PI} ${cx} ${cy})"` : '';

    if (obj.fillStyle === 'hachure' && fill !== 'none') {
      const pId = `hachure-${obj.id}`;
      svgContent += `<defs><pattern id="${pId}" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="${fill}" stroke-width="${Math.max(1, obj.size / 2)}" /></pattern></defs>`;
      fill = `url(#${pId})`;
    }

    if (obj.type === 'rectangle') {
      svgContent += `<rect x="${Math.min(obj.x, obj.x + obj.width)}" y="${Math.min(obj.y, obj.y + obj.height)}" width="${Math.abs(obj.width)}" height="${Math.abs(obj.height)}" fill="${fill}" stroke="${obj.color}" stroke-width="${obj.size}"${transform} />`;
    } else if (obj.type === 'circle') {
      svgContent += `<ellipse cx="${cx}" cy="${cy}" rx="${Math.abs(obj.width / 2)}" ry="${Math.abs(obj.height / 2)}" fill="${fill}" stroke="${obj.color}" stroke-width="${obj.size}"${transform} />`;
    } else if (obj.type === 'line' || obj.type === 'arrow') {
      let pathData = `M ${obj.x} ${obj.y} L ${obj.x + obj.width} ${obj.y + obj.height}`;
      if (obj.type === 'arrow') {
        const a = Math.atan2(obj.height, obj.width), hl = obj.size * 3, ex = obj.x + obj.width, ey = obj.y + obj.height;
        pathData += ` M ${ex} ${ey} L ${ex - hl * Math.cos(a - Math.PI / 6)} ${ey - hl * Math.sin(a - Math.PI / 6)}`;
        pathData += ` M ${ex} ${ey} L ${ex - hl * Math.cos(a + Math.PI / 6)} ${ey - hl * Math.sin(a + Math.PI / 6)}`;
      }
      svgContent += `<path d="${pathData}" fill="none" stroke="${obj.color}" stroke-width="${obj.size}" stroke-linecap="round" stroke-linejoin="round"${transform} />`;
    } else if (obj.type === 'text') {
      const isRTL = /[\u0600-\u06FF]/.test(obj.text || "");
      // هنا نقوم بتعقيم النص قبل إدراجه في ملف الـ SVG
      const sanitizedText = escapeXML(obj.text || "");
      svgContent += `
        <text 
          x="${isRTL ? obj.x + obj.width : obj.x}" 
          y="${obj.y}" 
          fill="${obj.color}" 
          font-family="sans-serif" 
          font-weight="bold" 
          font-size="${obj.size}"
          text-anchor="${isRTL ? 'end' : 'start'}"
          dominant-baseline="hanging"${transform}
        >${sanitizedText}</text>`;
    } else if (obj.type === 'stroke' && obj.points && obj.points.length > 0) {
      const pathData = obj.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      svgContent += `<path d="${pathData}" fill="none" stroke="${obj.color}" stroke-width="${obj.size}" stroke-linecap="round" stroke-linejoin="round"${transform} />`;
    }
  });

  svgContent += '</svg>';
  const blob = new Blob([svgContent], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'revo-artwork.svg';
  a.click();
};