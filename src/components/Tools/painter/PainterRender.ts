import { Point, SceneObject, HANDLE_SIZE, GRID_SIZE } from './types';

const dHachure = (c: CanvasRenderingContext2D, o: SceneObject) => {
  c.save(); c.beginPath();
  if (o.type === 'rectangle') c.rect(o.x, o.y, o.width, o.height);
  else c.ellipse(o.x+o.width/2, o.y+o.height/2, Math.abs(o.width/2), Math.abs(o.height/2), 0, 0, Math.PI*2);
  c.clip(); c.beginPath(); c.strokeStyle = o.fillColor || o.color; c.lineWidth = Math.max(1, o.size / 2);
  const g = 10, a = Math.PI/4, cx = o.x+o.width/2, cy = o.y+o.height/2, r = Math.hypot(o.width, o.height)/2, cos = Math.cos(a), sin = Math.sin(a);
  for (let i = -r; i <= r; i += g) {
    const nx = cx - i * sin, ny = cy + i * cos;
    c.moveTo(nx + r * cos, ny + r * sin); c.lineTo(nx - r * cos + (Math.random()-.5)*3, ny - r * sin + (Math.random()-.5)*3);
  }
  c.stroke(); c.restore();
};

export const generateRenderPaths = (obj: SceneObject): Point[][] => {
  if (obj.type === 'text') return [];
  const j = (v: number) => v + (Math.random() - 0.5) * 2.5, a = (p: Point[]) => p.map(pt => ({ x: j(pt.x), y: j(pt.y) }));
  const paths: Point[][] = [], { x, y, width: w, height: h, type, points } = obj;
  if (type === 'stroke' && points) paths.push(a(points), a(points));
  else if (type === 'rectangle') {
    const p = [{x,y}, {x:x+w,y}, {x:x+w,y:y+h}, {x,y:y+h}, {x,y}]; paths.push(a(p), a(p));
  } else if (type === 'circle') {
    const rx = Math.abs(w/2), ry = Math.abs(h/2), cx = x+w/2, cy = y+h/2, p = [];
    for (let i = 0; i <= Math.PI * 2.1; i += Math.PI/12) p.push({ x: cx + Math.cos(i)*rx, y: cy + Math.sin(i)*ry });
    paths.push(a(p), a(p));
  } else if (type === 'line' || type === 'arrow') {
    paths.push(a([{x,y}, {x:x+w,y:y+h}]), a([{x,y}, {x:x+w,y:y+h}]));
    if (type === 'arrow') {
      const a1 = Math.atan2(h, w), hl = obj.size * 3;
      const h1 = [{x:x+w,y:y+h}, {x:x+w-hl*Math.cos(a1-Math.PI/6), y:y+h-hl*Math.sin(a1-Math.PI/6)}];
      const h2 = [{x:x+w,y:y+h}, {x:x+w-hl*Math.cos(a1+Math.PI/6), y:y+h-hl*Math.sin(a1+Math.PI/6)}];
      paths.push(a(h1), a(h1), a(h2), a(h2));
    }
  } return paths;
};

export const renderGrid = (ctx: CanvasRenderingContext2D, w: number, h: number, s: number, pan: Point, isL: boolean) => {
  ctx.save(); ctx.strokeStyle = isL ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1 / s; ctx.beginPath();
  const left = -pan.x / s, top = -pan.y / s, right = left + w / s, bottom = top + h / s;
  const startX = Math.floor(left / GRID_SIZE) * GRID_SIZE, startY = Math.floor(top / GRID_SIZE) * GRID_SIZE;
  for (let x = startX; x < right; x += GRID_SIZE) { ctx.moveTo(x, top); ctx.lineTo(x, bottom); }
  for (let y = startY; y < bottom; y += GRID_SIZE) { ctx.moveTo(left, y); ctx.lineTo(right, y); }
  ctx.stroke(); ctx.restore();
};

export const renderObject = (ctx: CanvasRenderingContext2D, obj: SceneObject, sel: boolean, s: number) => {
  ctx.save(); ctx.strokeStyle = obj.color; ctx.fillStyle = obj.fillColor && obj.fillColor !== 'transparent' ? obj.fillColor : 'transparent';
  ctx.lineWidth = obj.size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (obj.angle) { const cx = obj.x + obj.width/2, cy = obj.y + obj.height/2; ctx.translate(cx, cy); ctx.rotate(obj.angle); ctx.translate(-cx, -cy); }
  ctx.beginPath();
  if (obj.type === 'text') {
    ctx.font = `bold ${obj.size}px sans-serif`; ctx.fillStyle = obj.color; ctx.textBaseline = 'top';
    const rtl = /[\u0600-\u06FF]/.test(obj.text || ''); ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(obj.text || '', rtl ? obj.x + obj.width : obj.x, obj.y);
  } else if (obj.renderPaths?.length) {
    obj.renderPaths.forEach(p => { if (p.length) { ctx.moveTo(p[0].x, p[0].y); for (let i=1; i<p.length; i++) ctx.lineTo(p[i].x, p[i].y); } });
    if (ctx.fillStyle !== 'transparent' && ['rectangle','circle'].includes(obj.type)) { obj.fillStyle === 'hachure' ? dHachure(ctx, obj) : ctx.fill(); } ctx.stroke();
  } else if (obj.type === 'stroke' && obj.points?.length) {
    ctx.moveTo(obj.points[0].x, obj.points[0].y); for (let i=1; i<obj.points.length; i++) ctx.lineTo(obj.points[i].x, obj.points[i].y); ctx.stroke();
  } else if (obj.type === 'rectangle') { ctx.rect(obj.x, obj.y, obj.width, obj.height); if (ctx.fillStyle !== 'transparent') { obj.fillStyle === 'hachure' ? dHachure(ctx, obj) : ctx.fill(); } ctx.stroke();
  } else if (obj.type === 'circle') { ctx.ellipse(obj.x+obj.width/2, obj.y+obj.height/2, Math.abs(obj.width/2), Math.abs(obj.height/2), 0, 0, Math.PI*2); if (ctx.fillStyle !== 'transparent') { obj.fillStyle === 'hachure' ? dHachure(ctx, obj) : ctx.fill(); } ctx.stroke();
  } else if (obj.type === 'line' || obj.type === 'arrow') { ctx.moveTo(obj.x, obj.y); ctx.lineTo(obj.x+obj.width, obj.y+obj.height); ctx.stroke(); if (obj.type === 'arrow') { const a = Math.atan2(obj.height, obj.width), hl = obj.size * 3; ctx.beginPath(); ctx.moveTo(obj.x+obj.width, obj.y+obj.height); ctx.lineTo(obj.x+obj.width-hl*Math.cos(a-Math.PI/6), obj.y+obj.height-hl*Math.sin(a-Math.PI/6)); ctx.moveTo(obj.x+obj.width, obj.y+obj.height); ctx.lineTo(obj.x+obj.width-hl*Math.cos(a+Math.PI/6), obj.y+obj.height-hl*Math.sin(a+Math.PI/6)); ctx.stroke(); } }
  if (sel) {
    ctx.strokeStyle = '#6C63FF'; ctx.lineWidth = 1/s; ctx.setLineDash([5/s, 5/s]); ctx.strokeRect(obj.x, obj.y, obj.width, obj.height); ctx.setLineDash([]);
    ctx.fillStyle = '#fff'; const hs = HANDLE_SIZE/s, dH = (x:number, y:number) => { ctx.beginPath(); ctx.rect(x-hs/2, y-hs/2, hs, hs); ctx.fill(); ctx.stroke(); };
    dH(obj.x, obj.y); dH(obj.x+obj.width, obj.y); dH(obj.x, obj.y+obj.height); dH(obj.x+obj.width, obj.y+obj.height); const rY = obj.y - 30/s; dH(obj.x+obj.width/2, rY); ctx.beginPath(); ctx.moveTo(obj.x+obj.width/2, obj.y); ctx.lineTo(obj.x+obj.width/2, rY); ctx.stroke();
  } ctx.restore();
};