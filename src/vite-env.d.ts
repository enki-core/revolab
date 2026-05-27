/// <reference types="vite/client" />

interface Window {
  trustedTypes?: {
    createPolicy: (name: string, options: any) => any;
  };
}
