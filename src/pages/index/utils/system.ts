export const clearSystemMemory = () => {
  localStorage.clear();
  sessionStorage.clear();
  document.cookie.split(';').forEach(c => document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/'));
  window.location.reload();
};