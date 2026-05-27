import { Point, SceneObject, HANDLE_SIZE, GRID_SIZE } from './types';
import { generateRenderPaths } from './PainterRender';

export const hitTest = (obj: SceneObject, x: number, y: number, scale: number): boolean => {
  const m = 10 / scale, t = obj.size / 2 + m; let px = x, py = y;
  if (obj.angle) {
    const cx = obj.x + obj.width / 2, cy = obj.y + obj.height / 2, dx = x - cx, dy = y - cy;
    px = cx + dx * Math.cos(-obj.angle) - dy * Math.sin(-obj.angle); py = cy + dx * Math.sin(-obj.angle) + dy * Math.cos(-obj.angle);
  }
  if (['rectangle','text'].includes(obj.type)) return px >= obj.x - m && px <= obj.x + obj.width + m && py >= obj.y - m && py <= obj.y + obj.height + m;
  if (obj.type === 'circle') return Math.abs(obj.width/2) && Math.abs(obj.height/2) ? (Math.pow(px-(obj.x+obj.width/2), 2)/Math.pow(Math.abs(obj.width/2)+m, 2)) + (Math.pow(py-(obj.y+obj.height/2), 2)/Math.pow(Math.abs(obj.height/2)+m, 2)) <= 1 : false;
  if (['stroke','line','arrow'].includes(obj.type)) {
    if (obj.type !== 'stroke') return distToSegment({ x: px, y: py }, { x: obj.x, y: obj.y }, { x: obj.x + obj.width, y: obj.y + obj.height }) < t;
    return obj.points.some((p, i) => i < obj.points.length - 1 && distToSegment({ x: px, y: py }, p, obj.points[i+1]) < t);
  } return false;
};
export const distToSegment = (p: Point, v: Point, w: Point) => {
  const l2 = (v.x - w.x)**2 + (v.y - w.y)**2; if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
  const t = Math.max(0, Math.min(1, ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2));
  return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
};
export const getHandleAt = (obj: SceneObject, x: number, y: number, scale: number) => {
  const s = HANDLE_SIZE / scale; let px = x, py = y;
  if (obj.angle) {
    const cx = obj.x + obj.width / 2, cy = obj.y + obj.height / 2, dx = x - cx, dy = y - cy;
    px = cx + dx * Math.cos(-obj.angle) - dy * Math.sin(-obj.angle); py = cy + dx * Math.sin(-obj.angle) + dy * Math.cos(-obj.angle);
  }
  if (Math.hypot(px - obj.x, py - obj.y) < s) return 'tl'; if (Math.hypot(px - (obj.x + obj.width), py - obj.y) < s) return 'tr';
  if (Math.hypot(px - obj.x, py - (obj.y + obj.height)) < s) return 'bl'; if (Math.hypot(px - (obj.x + obj.width), py - (obj.y + obj.height)) < s) return 'br';
  return Math.hypot(px - (obj.x + obj.width / 2), py - (obj.y - 30 / scale)) < s ? 'rot' : null;
};
export const escapeXML = (s: string) => s.replace(/[<>&"']/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c as any]));
export const simplifyPath = (pts: Point[], ep: number = 1): Point[] => {
  if (pts.length <= 2) return pts; let dm = 0, idx = 0, last = pts.length - 1;
  for (let i = 1; i < last; i++) { const d = distToSegment(pts[i], pts[0], pts[last]); if (d > dm) { idx = i; dm = d; } }
  return dm > ep ? [...simplifyPath(pts.slice(0, idx + 1), ep).slice(0, -1), ...simplifyPath(pts.slice(idx), ep)] : [pts[0], pts[last]];
};
export const applyTransform = (obj: SceneObject, init: SceneObject, type: string, dx: number, dy: number, p: Point) => {
  delete obj.renderPaths;
  if (type === 'move') { obj.x = init.x + dx; obj.y = init.y + dy; if (obj.type === 'stroke') obj.points = init.points.map(pt => ({ x: pt.x + dx, y: pt.y + dy })); }
  else if (type === 'rot') obj.angle = Math.atan2(p.y - (init.y + init.height / 2), p.x - (init.x + init.width / 2)) + Math.PI / 2;
  else {
    if (type.includes('l')) { obj.x = init.x + dx; obj.width = init.width - dx; } if (type.includes('r')) obj.width = init.width + dx;
    if (type.includes('t')) { obj.y = init.y + dy; obj.height = init.height - dy; } if (type.includes('b')) obj.height = init.height + dy;
    if (obj.type === 'stroke' && init.width && init.height) obj.points = init.points.map(pt => ({ x: obj.x + (pt.x - init.x) * (obj.width / init.width), y: obj.y + (pt.y - init.y) * (obj.height / init.height) }));
  }
};
export const finalizeObj = (obj: SceneObject, scale: number): SceneObject => {
  if (obj.type === 'stroke' && obj.points.length) {
    obj.points = simplifyPath(obj.points, 1 / scale); const xs = obj.points.map(p => p.x), ys = obj.points.map(p => p.y);
    obj.x = Math.min(...xs); obj.y = Math.min(...ys); obj.width = Math.max(...xs) - obj.x; obj.height = Math.max(...ys) - obj.y;
  } else { if (obj.width < 0) { obj.x += obj.width; obj.width = Math.abs(obj.width); } if (obj.height < 0) { obj.y += obj.height; obj.height = Math.abs(obj.height); } }
  obj.renderPaths = generateRenderPaths(obj); return obj;
};