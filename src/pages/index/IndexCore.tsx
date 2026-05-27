if (typeof window !== 'undefined') {
  // تنظيف الـ Service Workers في بيئة التطوير لتجنب مشاكل الكاش
  if (import.meta.env.DEV && 'serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        registration.unregister();
      }
    });
  }
}
import { createRoot } from 'react-dom/client';
import './core/index.css';
import App from './core/Index.tsx';
import { loadRuntimeConfig } from './utils/config';

// --- Suppress React Router v7 Future Flag Warnings from SDK ---
const originalWarn = console.warn;
console.warn = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('React Router Future Flag Warning')) {
    return; // Ignore framework deprecation warnings
  }
  originalWarn(...args);
};

// Load runtime configuration before rendering the app
async function initializeApp() {
  try {
    await loadRuntimeConfig();
  } catch (error) {
    // Silently use defaults
  }

  // Render the app
  createRoot(document.getElementById('root')!).render(<App />);
}

// Initialize the app
initializeApp();
