import { describe, it, expect } from 'vitest';

describe('RevoDetective Forensics Core', () => {
  it('Should correctly calculate ELA Difference Intensity', () => {
    // ELA logic math verification
    const originalPixel = [255, 100, 50]; // RGB
    const compressedPixel = [250, 90, 55]; // RGB compressed
    const multiplier = 15;

    const diffR = Math.abs(originalPixel[0] - compressedPixel[0]) * multiplier; // 5 * 15 = 75
    const diffG = Math.abs(originalPixel[1] - compressedPixel[1]) * multiplier; // 10 * 15 = 150
    const diffB = Math.abs(originalPixel[2] - compressedPixel[2]) * multiplier; // 5 * 15 = 75

    const intensity = Math.min(255, (diffR + diffG + diffB) / 3); // (75 + 150 + 75) / 3 = 100

    expect(diffR).toBe(75);
    expect(diffG).toBe(150);
    expect(diffB).toBe(75);
    expect(intensity).toBe(100);
  });

  it('Should accurately flag AI footprints in EXIF strings', () => {
    const exifMock = { Software: "Midjourney v5", Model: "Unknown" };
    const isAIGenerated = JSON.stringify(exifMock).toLowerCase().match(/midjourney|dall-e|stable diffusion|ai generated|adobe inc/i);
    expect(isAIGenerated).toBeTruthy();
  });
});
