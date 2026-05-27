self.onmessage = async (e) => {
  const { imageBitmap, width, height, quality, multiplier, heatmap, detectAreas } = e.data;

  try {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get 2d context");

    ctx.drawImage(imageBitmap, 0, 0, width, height);
    const originalData = ctx.getImageData(0, 0, width, height);

    const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: quality / 100 });
    const compressedBitmap = await createImageBitmap(blob);

    const jpegCanvas = new OffscreenCanvas(width, height);
    const jpegCtx = jpegCanvas.getContext("2d");
    if (!jpegCtx) throw new Error("Could not get 2d context for jpeg");
    
    jpegCtx.drawImage(compressedBitmap, 0, 0, width, height);
    const compressedData = jpegCtx.getImageData(0, 0, width, height);

    const diffCanvas = new OffscreenCanvas(width, height);
    const diffCtx = diffCanvas.getContext("2d");
    if (!diffCtx) throw new Error("Could not get 2d context for diff");
    
    const diffImageData = diffCtx.createImageData(width, height);
    const blocks: {x: number, y: number, intensity: number}[] = [];
    const blockSize = 20;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        
        const diffR = Math.abs(originalData.data[i] - compressedData.data[i]) * multiplier;
        const diffG = Math.abs(originalData.data[i + 1] - compressedData.data[i + 1]) * multiplier;
        const diffB = Math.abs(originalData.data[i + 2] - compressedData.data[i + 2]) * multiplier;
        
        const intensity = Math.min(255, (diffR + diffG + diffB) / 3);

        if (heatmap) {
          if (intensity < 64) {
            diffImageData.data[i] = 0; diffImageData.data[i+1] = intensity * 4; diffImageData.data[i+2] = 255;
          } else if (intensity < 128) {
            diffImageData.data[i] = 0; diffImageData.data[i+1] = 255; diffImageData.data[i+2] = 255 - (intensity - 64) * 4;
          } else if (intensity < 192) {
            diffImageData.data[i] = (intensity - 128) * 4; diffImageData.data[i+1] = 255; diffImageData.data[i+2] = 0;
          } else {
            diffImageData.data[i] = 255; diffImageData.data[i+1] = 255 - (intensity - 192) * 4; diffImageData.data[i+2] = 0;
          }
        } else {
          diffImageData.data[i] = intensity;
          diffImageData.data[i + 1] = intensity;
          diffImageData.data[i + 2] = intensity;
        }
        diffImageData.data[i + 3] = 255;

        if (detectAreas && x % blockSize === 0 && y % blockSize === 0) {
          blocks.push({ x, y, intensity: 0 });
        }
        if (detectAreas) {
          const block = blocks.find(b => x >= b.x && x < b.x + blockSize && y >= b.y && y < b.y + blockSize);
          if (block) block.intensity += intensity;
        }
      }
    }

    diffCtx.putImageData(diffImageData, 0, 0);

    if (detectAreas && blocks.length > 0) {
      blocks.forEach(b => b.intensity /= (blockSize * blockSize));
      blocks.sort((a, b) => b.intensity - a.intensity);
      const topBlocks = blocks.slice(0, Math.max(1, Math.floor(blocks.length * 0.01)));
      
      diffCtx.strokeStyle = "#ff0000";
      diffCtx.lineWidth = 2;
      topBlocks.forEach(b => {
        if (b.intensity > 100) diffCtx.strokeRect(b.x, b.y, blockSize, blockSize);
      });
    }

    const finalBlob = await diffCanvas.convertToBlob({ type: "image/png" });
    self.postMessage({ success: true, blob: finalBlob });

  } catch (error: any) {
    self.postMessage({ success: false, error: error.message });
  }
};
