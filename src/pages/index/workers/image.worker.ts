const MIME_MAP: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  ico: "image/x-icon",
};

let magickInitPromise: Promise<void> | null = null;
let ImageMagick: any, MagickFormat: any, MagickGeometry: any, ColorSpace: any, FilterType: any, MagickColor: any, AlphaOption: any;

self.onmessage = async (e: MessageEvent) => {
  const { file, targetExtension, options, keepDimensions } = e.data;

  try {
    // تهيئة المحرك في الخيط المنفصل لمرة واحدة
    if (!magickInitPromise) {
      magickInitPromise = (async () => {
        // الاستيراد الديناميكي من خوادم CDN لتفادي أخطاء Vite ولتوفير مساحة التطبيق (Zero-Config)
        const magickModule = await import('https://esm.run/@imagemagick/magick-wasm');
        
        ImageMagick = magickModule.ImageMagick; // التصحيح هنا: اسم الكائن المُصدّر هو ImageMagick
        MagickFormat = magickModule.MagickFormat;
        MagickGeometry = magickModule.MagickGeometry;
        ColorSpace = magickModule.ColorSpace;
        FilterType = magickModule.FilterType;
        MagickColor = magickModule.MagickColor;
        AlphaOption = magickModule.AlphaOption;

        // جلب ملف الـ WASM يدوياً كـ ArrayBuffer لمنع مشكلة (BufferSource is empty) المزعجة
        const wasmResponse = await fetch('https://cdn.jsdelivr.net/npm/@imagemagick/magick-wasm/dist/magick.wasm');
        if (!wasmResponse.ok) {
          throw new Error(`فشل تحميل محرك الصور: ${wasmResponse.statusText}`);
        }
        const wasmBytes = await wasmResponse.arrayBuffer();
        await magickModule.initializeImageMagick(wasmBytes);
      })();
    }
    await magickInitPromise;

    self.postMessage({ type: 'progress', percent: 15 }); // تم تهيئة المحرك

    const targetExt = targetExtension.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);

    self.postMessage({ type: 'progress', percent: 40 }); // تم قراءة الملف للذاكرة

    let blobs: Blob[] = [];
    let svgOutput = false;
    let svgW = 0, svgH = 0;

    const processImage = (img: any) => {
      if (targetExt === 'svg') {
        svgOutput = true;
        svgW = img.width;
        svgH = img.height;
        return;
      }

      if (options?.autoColorSpace && img.colorSpace === ColorSpace.CMYK) {
        img.transformColorSpace(ColorSpace.sRGB);
      }

      self.postMessage({ type: 'progress', percent: 65 }); // تمت المعالجة الأولية

      let targetW = img.width;
      let targetH = img.height;

      if (!keepDimensions && targetExt !== 'ico') {
        if (options?.width && !options?.height) {
          targetW = options.width;
          targetH = Math.round((options.width / img.width) * img.height);
        } else if (!options?.width && options?.height) {
          targetH = options.height;
          targetW = Math.round((options.height / img.height) * img.width);
        } else if (options?.width && options?.height) {
          targetW = options.width;
          targetH = options.height;
        }
      } else if (targetExt === "ico" && !keepDimensions) {
        targetW = 32;
        targetH = 32;
      }

      img.filterType = FilterType.Lanczos;
      const geometry = new MagickGeometry(targetW, targetH);
      const fit = options?.fit || 'fill';

      if (fit === 'fill') { geometry.ignoreAspectRatio = true; img.resize(geometry); } 
      else if (fit === 'cover') { geometry.fillArea = true; img.resize(geometry); img.crop(new MagickGeometry(targetW, targetH)); } 
      else if (fit === 'contain') { img.resize(geometry); img.backgroundColor = new MagickColor('#00000000'); img.extent(new MagickGeometry(targetW, targetH)); }

      if (targetExt === "jpg" || targetExt === "jpeg") { img.backgroundColor = new MagickColor('#FFFFFFFF'); img.alpha(AlphaOption.Remove); }

      // حقن كثافة البكسلات (DPI)
      if (options?.dpi) {
        img.density = new MagickGeometry(options.dpi, options.dpi);
      }

      const formatMap: Record<string, any> = { png: MagickFormat.Png, jpg: MagickFormat.Jpeg, jpeg: MagickFormat.Jpeg, webp: MagickFormat.Webp, avif: MagickFormat.Avif, ico: MagickFormat.Ico, tiff: MagickFormat.Tiff, bmp: MagickFormat.Bmp };
      const mFormat = formatMap[targetExt] || MagickFormat.Png;

      let outputData = new Uint8Array();
      
      // خوارزمية البحث الثنائي (Binary Search) للحصول على الحجم المستهدف
      if (options?.targetFileSize && ['jpg', 'jpeg', 'webp', 'avif'].includes(targetExt)) {
        const targetBytes = options.targetFileSize * 1024;
        let minQ = 5;
        let maxQ = 100;
        let bestData: Uint8Array | null = null;
        let bestDiff = Infinity;

        for (let step = 0; step < 7; step++) {
          const midQ = Math.floor((minQ + maxQ) / 2);
          img.quality = midQ;
          let tempBuffer = new Uint8Array();
          img.write(mFormat, (data: any) => { tempBuffer = new Uint8Array(data); });
          const diff = targetBytes - tempBuffer.byteLength;

          // نبحث عن أقرب حجم أقل من أو يساوي الحجم المطلوب
          if (diff >= 0 && diff < bestDiff) {
            bestDiff = diff;
            bestData = tempBuffer;
          }
          if (tempBuffer.byteLength > targetBytes) maxQ = midQ - 1; // الحجم كبير جداً -> قلل الجودة
          else if (tempBuffer.byteLength < targetBytes) minQ = midQ + 1; // الحجم صغير جداً -> ارفع الجودة للاقتراب من الهدف
          else { bestData = tempBuffer; break; } // تطابق تام
        }
        
        // إذا لم نجد أي حجم يطابق، نستخدم أقل جودة ممكنة (5)، عدا ذلك نستخدم أفضل نتيجة
        if (!bestData) { 
            img.quality = 5; 
            img.write(mFormat, (data: any) => { outputData = new Uint8Array(data); }); 
        }
        else { outputData = bestData; }
      } else {
        img.quality = options?.quality || 80;
        img.write(mFormat, (data: any) => { outputData = new Uint8Array(data); });
      }

      const mimeType = MIME_MAP[targetExt] || "image/png";
      blobs.push(new Blob([outputData], { type: mimeType }));
    };

    self.postMessage({ type: 'progress', percent: 60 });

    if (options?.extractLayers && (file.name.toLowerCase().endsWith('.gif') || file.name.toLowerCase().endsWith('.tiff'))) {
      ImageMagick.readCollection(data, (images: any) => {
        for (let i = 0; i < images.length; i++) {
          processImage(images[i]);
        }
      });
    } else {
      ImageMagick.read(data, (img: any) => {
        processImage(img);
      });
    }

    self.postMessage({ type: 'progress', percent: 100 }); // انتهى بالكامل

    if (svgOutput) {
      // استخدام FileReader لتوليد Base64 بلمح البصر دون تجميد الخيط بحلقات الدوران
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(new Blob([arrayBuffer], { type: file.type || "image/png" }));
      });
      const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}"><image href="${dataUrl}" width="${svgW}" height="${svgH}" /></svg>`;
      blobs = [new Blob([svgContent], { type: 'image/svg+xml' })];
    }

    if (blobs.length === 0) throw new Error("فشل التحويل عبر محرك ImageMagick");
    self.postMessage({ blobs });
  } catch (error: any) {
    self.postMessage({ error: error.message });
  }
};