/*
 * Revo - مجموعة الأدوات المتكاملة
 * Copyright (C) 2026 RVLB
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import React, { lazy } from "react";
import {
  KeyRound, ShieldCheck, Camera, Terminal, FileText, Sparkles,
  Hourglass, Calculator, Edit3, Download, Cpu, Cloud,
  Vault, ListChecks, Youtube, FileArchive,
  Info, Wifi, Coins, Target, CalendarDays, Layers,
  Wallet, ArrowRightLeft, X, ScanSearch, BarChart3,
  Ghost, LayoutGrid, Map as MapIcon, FileAudio, Gamepad2, Star, QrCode, MonitorUp, Maximize2
} from "lucide-react";

// --- Legal Disclaimer Component for Media Tools ---
const Disclaimer = () => (
    <div className="mt-4 p-2 text-xs text-center text-yellow-200 bg-yellow-900/50 border border-yellow-700/50 rounded-lg" dir="auto">
        <p className="font-bold">⚠️ إخلاء مسؤولية قانوني</p>
        <p className="mt-1">
            استخدامك لهذه الأداة على مسؤوليتك الخاصة. تأكد من أنك لا تنتهك حقوق النشر أو شروط خدمة المنصة.
        </p>
    </div>
);

// --- Lazy Loaded Components ---
export const RevoPainter = lazy(() => import("@/components/Tools/painter/RevoPainter"));
export const ToolCard = lazy(() => import("@/components/games/ToolCard"));
export const RevoNotepad = lazy(() => import("@/components/Tools/RevoNotepad"));
export const RevoWeather = lazy(() => import("@/components/Tools/RevoWeather"));
export const SystemInfo = lazy(() => import("@/components/Tools/SystemInfo"));
export const CurrencyConverter = lazy(() => import("@/components/Tools/CurrencyConverter"));
export const UnitConverter = lazy(() => import("@/components/Tools/UnitConverter"));
export const NetworkSpeed = lazy(() => import("@/components/Network/NetworkSpeed"));
export const StoryLab = lazy(() => import("@/components/games/StoryLab"));
export const RevoCalendar = lazy(() => import("@/components/Tools/RevoCalendar"));
export const FinanceManager = lazy(() => import("@/components/Tools/FinanceManager"));
export const RevoTimer = lazy(() => import("@/components/Tools/RevoTimer"));
export const CyberCalculator = lazy(() => import("@/components/Tools/CyberCalculator"));
export const AgeCalculator = lazy(() => import("@/components/Tools/AgeCalculator"));
export const TasbihCounter = lazy(() => import("@/components/Tools/TasbihCounter"));
export const PDFConverter = lazy(() => import("@/components/convert/PDFConverter"));
export const ImageConverter = lazy(() => import("@/components/convert/imgconv/ImageConverter"));
export const AudioConv = lazy(() => import("@/components/convert/audioconv"));
export const VideoConverter = lazy(() => import("@/components/convert/VideoConverter"));
export const PasswordGenerator = lazy(() => import("@/components/Security/PasswordGenerator"));
export const AboutUsContent = lazy(() => import("@/components/AboutUsContent"));
export const RevoEncryption = lazy(() => import("@/components/Security/RevoEncryption"));
export const ImageSteganography = lazy(() => import("@/components/Security/ImageSteganography"));
export const RevoVault = lazy(() => import("@/components/Security/RevoVault-Core/RevoVault")); 
export const RevoTasks = lazy(() => import("@/components/Tools/RevoTasks")); 
export const RevoTransfer = lazy(() => import("@/components/Network/RevoTransfer"));
export const YouTubeDownloader = lazy(() => import("@/components/MediaTools/YouTubeDownloader"));
export const ZipAnalyzer = lazy(() => import("@/components/Security/ZipAnalyzer"));
export const MetadataExtractor = lazy(() => import("@/components/Security/RevoDetective/RevoDetective"));
export const ServerBreaker = lazy(() => import("@/components/games/ServerBreaker"));
export const RevoAuth = lazy(() => import("@/components/Security/RevoAuth"));
export const RevoZero = lazy(() => import("@/components/Security/RevoZero"));
export const QRCodeGenerator = lazy(() => import("@/components/Tools/QRCodeGenerator"));
export const RevoSnakePro = lazy(() => import("@/components/Tools/RevoSnake"));
export const PixelToDotMapper = lazy(() => import("@/components/Tools/PixelToDotMapper"));

// Games
export const SnakeGame = lazy(() => import("@/components/games/SnakeGame"));
export const TetrisGame = lazy(() => import("@/components/games/TetrisGame"));
export const ChessGame = lazy(() => import("@/components/games/ChessGame"));
export const TicTacToe = lazy(() => import("@/components/games/TicTacToe"));
export const AlienShooter = lazy(() => import("@/components/games/AlienShooter"));
export const ChickenGame = lazy(() => import("@/components/games/ChickenGame"));
export const CapitalsGame = lazy(() => import("@/components/games/CapitalsGame"));
export const CardsGame = lazy(() => import("@/components/games/CardsGame"));

// Media
export const TikTokDownloader = lazy(() => import("@/components/MediaTools/TikTokDownloader"));
export const TikTokVideoStats = lazy(() => import("@/components/MediaTools/TikTokVideoStats"));
export const TikTokUserProfile = lazy(() => import("@/components/MediaTools/TikTokUserProfile"));

// --- Configuration Functions ---
export { getInitialSettings } from "../utils/settings";
export { getMobileStyles } from "../theme/mobileStyles";

export const navItems = [
  { id: 'Day-tools', label: 'الأدوات', label_en: 'Tools', label_es: 'Herramientas', color: '#6366f1', icon: <ListChecks /> },
  { id: 'Security', label: 'الأمن السيبراني', label_en: 'Security', label_es: 'Seguridad', color: '#10b981', icon: <ShieldCheck /> },
  { id: 'MediaTools', label: 'ميديا', label_en: 'Media', label_es: 'Multimedia', color: '#ef4444', icon: <Youtube /> },
  { id: 'convert', label: 'محولات', label_en: 'Converters', label_es: 'Convertidores', color: '#f59e0b', icon: <ArrowRightLeft /> },
  { id: 'Network', label: 'شبكات', label_en: 'Network', label_es: 'Red', color: '#06b6d4', icon: <Wifi /> },
  { id: 'games', label: 'ألعاب', label_en: 'Games', label_es: 'Juegos', color: '#8b5cf6', icon: <Gamepad2 /> },
  { id: 'favorites', label: 'المفضلة', label_en: 'Favorites', label_es: 'Favoritos', color: '#eab308', icon: <Star /> }
];

const TOOLS_MAP: Record<string, any[]> = {
    'Day-tools': [
      { id: 'TasbihCounter', title: 'مسبحة إلكترونية', titleEn: 'Digital Tasbih', titleEs: 'Tasbih Digital', comp: <TasbihCounter />, color: '#6366f1', icon: <ListChecks />, tall: true },
      { id: 'CyberCalculator', title: 'آلة حاسبة', titleEn: 'Calculator', titleEs: 'Calculadora', comp: <CyberCalculator />, color: '#6366f1', icon: <Calculator />, large: true, tall: true },
      { id: 'RevoNotepad', title: 'مفكرة ريفو', titleEn: 'Revo Notepad', titleEs: 'Bloc de Notas Revo', comp: <RevoNotepad />, color: '#6366f1', icon: <Edit3 />, large: true, tall: true },
      { id: 'RevoTasks', title: 'إدارة المهام', titleEn: 'Task Manager', titleEs: 'Gestor de Tareas', comp: <RevoTasks />, color: '#6366f1', icon: <FileText />, large: true },
      { id: 'QRCodeGenerator', title: 'مولد QR', titleEn: 'QR Generator', titleEs: 'Generador QR', comp: <QRCodeGenerator />, color: '#6366f1', icon: <QrCode />, large: true, tall: true },
      { id: 'RevoTimer', title: 'المؤقت', titleEn: 'Timer', titleEs: 'Temporizador', comp: <RevoTimer />, color: '#6366f1', icon: <Hourglass /> },
      { id: 'RevoWeather', title: 'الطقس', titleEn: 'Weather', titleEs: 'Clima', comp: <RevoWeather />, color: '#6366f1', icon: <Cloud />, large: true },
      { id: 'FinanceManager', title: 'الإدارة المالية', titleEn: 'Finance Manager', titleEs: 'Gestor Financiero', comp: <FinanceManager />, color: '#6366f1', icon: <Wallet />, large: true, tall: true },
      { id: 'AgeCalculator', title: 'حاسبة العمر', titleEn: 'Age Calculator', titleEs: 'Calculadora de Edad', comp: <AgeCalculator />, color: '#6366f1', icon: <CalendarDays /> },
      { id: 'RevoCalendar', title: 'التقويم', titleEn: 'Calendar', titleEs: 'Calendario', comp: <RevoCalendar />, color: '#6366f1', icon: <CalendarDays />, tall: true },
      { id: 'SystemInfo', title: 'معلومات النظام', titleEn: 'System Info', titleEs: 'Info del Sistema', comp: <SystemInfo />, color: '#6366f1', icon: <Cpu />, large: true },
      { id: 'PixelToDotMapper', title: 'بكسل إلى نقاط', titleEn: 'Pixel-to-Dot Mapper', titleEs: 'Pixel a Puntos', comp: <PixelToDotMapper />, color: '#6366f1', icon: <Maximize2 />, large: true, tall: true },
      { id: 'RevoPainter', title: 'الرسام', titleEn: 'Painter', titleEs: 'Pintor', comp: <RevoPainter />, color: '#6366f1', icon: <Sparkles />, large: true, tall: true }
    ],
    'Security': [
      { id: 'PasswordGenerator', title: 'مولد كلمات المرور', titleEn: 'Password Generator', titleEs: 'Generador de Contraseñas', comp: <PasswordGenerator />, color: '#10b981', icon: <KeyRound />, large: true },
      { id: 'RevoZero', title: 'ريفو زيرو', titleEn: 'Revo Zero', titleEs: 'Revo Zero', comp: <RevoZero />, color: '#10b981', icon: <Ghost />, tall: true },
      { id: 'RevoVault', title: 'خزنة ريفو', titleEn: 'Revo Vault', titleEs: 'Bóveda Revo', comp: <RevoVault />, color: '#10b981', icon: <Vault />, large: true, tall: true },
      { id: 'RevoEncryption', title: 'التشفير', titleEn: 'Encryption', titleEs: 'Cifrado', comp: <RevoEncryption />, color: '#10b981', icon: <ShieldCheck />, tall: true },
      { id: 'ImageSteganography', title: 'إخفاء في الصور', titleEn: 'Image Steganography', titleEs: 'Esteganografía de Imágenes', comp: <ImageSteganography />, color: '#10b981', icon: <Camera />, large: true },
      { id: 'ZipAnalyzer', title: 'تحليل الملفات المضغوطة', titleEn: 'Zip Analyzer', titleEs: 'Analizador Zip', comp: <ZipAnalyzer />, color: '#10b981', icon: <FileArchive />, large: true },
      { id: 'RevoAuth', title: 'مصادق ريفو', titleEn: 'Revo Auth', titleEs: 'Revo Auth', comp: <RevoAuth />, color: '#10b981', icon: <ShieldCheck />, large: true },
      { id: 'MetadataExtractor', title: 'استخراج الميتاداتا', titleEn: 'Metadata Extractor', titleEs: 'Extractor de Metadatos', comp: <MetadataExtractor />, color: '#10b981', icon: <ScanSearch />, tall: true }
    ],
    'MediaTools': [
      { id: 'YouTubeDownloader', title: 'تحميل يوتيوب', titleEn: 'YouTube Downloader', titleEs: 'Descargador de YouTube', comp: <><YouTubeDownloader /><Disclaimer /></>, color: '#ef4444', icon: <Youtube />, large: true, tall: true },
      { id: 'TikTokDownloader', title: 'تحميل تيك توك', titleEn: 'TikTok Downloader', titleEs: 'Descargador de TikTok', comp: <><TikTokDownloader /><Disclaimer /></>, color: '#ef4444', icon: <Download />, large: true },
      { id: 'TikTokVideoStats', title: 'إحصائيات تيك توك', titleEn: 'TikTok Stats', titleEs: 'Estadísticas de TikTok', comp: <><TikTokVideoStats /><Disclaimer /></>, color: '#ef4444', icon: <BarChart3 />, tall: true },
      { id: 'TikTokUserProfile', title: 'ملف تيك توك', titleEn: 'TikTok Profile', titleEs: 'Perfil de TikTok', comp: <><TikTokUserProfile /><Disclaimer /></>, color: '#ef4444', icon: <Info /> }
    ],
    'convert': [
      { id: 'CurrencyConverter', title: 'تحويل العملات', titleEn: 'Currency Converter', titleEs: 'Conversor de Divisas', comp: <CurrencyConverter />, color: '#f59e0b', icon: <Coins />, large: true },
      { id: 'UnitConverter', title: 'تحويل الوحدات', titleEn: 'Unit Converter', titleEs: 'Conversor de Unidades', comp: <UnitConverter />, color: '#f59e0b', icon: <ArrowRightLeft />, tall: true },
      { id: 'PDFConverter', title: 'محول PDF', titleEn: 'PDF Converter', titleEs: 'Conversor a PDF', comp: <PDFConverter />, color: '#f59e0b', icon: <FileText />, large: true, tall: true },
      { id: 'ImageConverter', title: 'محول الصور', titleEn: 'Image Converter', titleEs: 'Conversor de Imágenes', comp: <ImageConverter />, color: '#f59e0b', icon: <Camera />, large: true },
      { id: 'AudioConv', title: 'محول الصوت', titleEn: 'Audio Converter', titleEs: 'Conversor de Audio', comp: <AudioConv />, color: '#f59e0b', icon: <FileAudio />, tall: true },
      { id: 'VideoConverter', title: 'محول الفيديو', titleEn: 'Video Converter', titleEs: 'Conversor de Video', comp: <VideoConverter />, color: '#f59e0b', icon: <MonitorUp /> }
    ],
    'Network': [
      { id: 'NetworkSpeed', title: 'سرعة الشبكة', titleEn: 'Network Speed', titleEs: 'Velocidad de Red', comp: <NetworkSpeed />, color: '#06b6d4', icon: <Wifi />, large: true, tall: true },
      { id: 'RevoTransfer', title: 'نقل الملفات', titleEn: 'File Transfer', titleEs: 'Transferencia de Archivos', comp: <RevoTransfer />, color: '#06b6d4', icon: <ArrowRightLeft />, large: true }
    ],
    'games': [
      { id: 'SnakeGame', title: 'لعبة الثعبان', titleEn: 'Snake Game', titleEs: 'Juego de la Serpiente', comp: <SnakeGame />, color: '#8b5cf6', icon: <Gamepad2 />, large: true, tall: true },
      { id: 'TetrisGame', title: 'تتريس', titleEn: 'Tetris', titleEs: 'Tetris', comp: <TetrisGame />, color: '#8b5cf6', icon: <LayoutGrid />, tall: true },
      { id: 'ChessGame', title: 'شطرنج', titleEn: 'Chess', titleEs: 'Ajedrez', comp: <ChessGame />, color: '#8b5cf6', icon: <Target />, large: true },
      { id: 'TicTacToe', title: 'إكس أو', titleEn: 'Tic Tac Toe', titleEs: 'Tres en Raya', comp: <TicTacToe />, color: '#8b5cf6', icon: <X /> },
      { id: 'AlienShooter', title: 'غزاة الفضاء', titleEn: 'Alien Shooter', titleEs: 'Tirador Alienígena', comp: <AlienShooter />, color: '#8b5cf6', icon: <Ghost />, large: true },
      { id: 'ChickenGame', title: 'لعبة الدجاجة', titleEn: 'Chicken Game', titleEs: 'Juego del Pollo', comp: <ChickenGame />, color: '#8b5cf6', icon: <Gamepad2 />, tall: true },
      { id: 'CapitalsGame', title: 'عواصم العالم', titleEn: 'World Capitals', titleEs: 'Capitales del Mundo', comp: <CapitalsGame />, color: '#8b5cf6', icon: <MapIcon />, large: true },
      { id: 'CardsGame', title: 'لعبة الذاكرة', titleEn: 'Memory Game', titleEs: 'Juego de Memoria', comp: <CardsGame />, color: '#8b5cf6', icon: <Layers />, tall: true },
      { id: 'StoryLab', title: 'مختبر القصص', titleEn: 'Story Lab', titleEs: 'Laboratorio de Historias', comp: <StoryLab />, color: '#8b5cf6', icon: <FileText />, large: true, tall: true },
      { id: 'RevoSnakePro', title: 'ثعبان ريفو برو', titleEn: 'Revo Snake Pro', titleEs: 'Revo Snake Pro', comp: <RevoSnakePro />, color: '#8b5cf6', icon: <Gamepad2 />, large: true },
      { id: 'ServerBreaker', title: 'كسر السيرفر', titleEn: 'Server Breaker', titleEs: 'Rompedor de Servidores', comp: <ServerBreaker />, color: '#8b5cf6', icon: <Terminal />, large: true }
    ],
};

export const getTools = (category: string) => {
  return (TOOLS_MAP[category] || []).map(t => ({ ...t, category }));
};
