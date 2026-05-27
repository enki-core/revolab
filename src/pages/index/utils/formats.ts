export interface ImageFormat {
  extension: string;
  mimeType: string;
  label: string;
}

export const IMAGE_FORMATS: ImageFormat[] = [
  { extension: 'png', mimeType: 'image/png', label: 'PNG' },
  { extension: 'jpg', mimeType: 'image/jpeg', label: 'JPG' },
  { extension: 'webp', mimeType: 'image/webp', label: 'WebP' },
  { extension: 'avif', mimeType: 'image/avif', label: 'AVIF' },
  { extension: 'ico', mimeType: 'image/x-icon', label: 'ICO' },
];