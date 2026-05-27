export const getInitialSettings = () => {
  const defaults = {
    theme: 'dark',
    cursorShape: 'default',
    cursorSize: 48,
    cursorSpeed: 50,
    cursorDot: true,
    matrixRain: true,
    matrixSpeed: 33,
    matrixSymbols: true,
    matrixColor: '#10B981',
    accentColor: '#6C63FF',
    soundEnabled: true,
    uiAnimations: true
  };
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('revo_app_settings');
    if (saved) { try { return { ...defaults, ...JSON.parse(saved) }; } catch (e) {} }
  }
  return defaults;
};