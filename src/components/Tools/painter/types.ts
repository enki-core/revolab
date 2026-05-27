export const STORAGE_KEY = 'revo_painter_v1';
export const HANDLE_SIZE = 8;
export const GRID_SIZE = 20;

export interface Point { x: number; y: number }

export interface SceneObject {
  id: string;
  type: 'stroke' | 'rectangle' | 'text' | 'circle' | 'line' | 'arrow';
  points: Point[];
  color: string;
  size: number;
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  fillColor?: string;
  fillStyle?: 'none' | 'solid' | 'hachure';
  groupId?: string;
  angle: number;
  renderPaths?: Point[][];
}

export type ToolType = 'pointer' | 'freedraw' | 'rectangle' | 'text' | 'circle' | 'line' | 'arrow';

export interface HeaderBarProps {
  isFullScreen: boolean;
  toggleFullScreen: () => void;
  isTouch: boolean;
  tr: any;
}

export interface DesktopSidebarProps {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  color: string;
  setColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  resetCamera: () => void;
  clearCanvas: (save?: boolean) => void;
  saveImage: () => void;
  exportSVG: () => void;
  tool: ToolType;
  setTool: (tool: ToolType) => void;
  tr: any;
  isLight: boolean;
  fillColor: string;
  setFillColor: (color: string) => void;
  fillStyle: 'none' | 'solid' | 'hachure';
  setFillStyle: (style: 'none' | 'solid' | 'hachure') => void;
  updateFill: (color: string, style: 'none' | 'solid' | 'hachure') => void;
  snapToGrid: boolean;
  setSnapToGrid: (v: boolean) => void;
}

export interface MobileToolbarProps extends Pick<DesktopSidebarProps, 'undo' | 'canUndo' | 'color' | 'setColor' | 'resetCamera' | 'saveImage' | 'exportSVG' | 'tool' | 'setTool' | 'tr' | 'isLight' | 'fillColor' | 'setFillColor' | 'fillStyle' | 'setFillStyle' | 'updateFill' | 'snapToGrid' | 'setSnapToGrid'> {}

export interface BrushSliderProps {
  brushSize: number;
  setBrushSize: (size: number) => void;
  isLight: boolean;
}