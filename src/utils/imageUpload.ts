const MAX_LOGO_DIMENSION = 256;
const MAX_PNG_DATA_URL_LENGTH = 140_000;

/**
 * Reads and resizes an uploaded image into a compact data URL
 * so it persists reliably in both Vercel KV/Upstash Redis and localStorage.
 */
export function readLogoFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Format gambar tidak valid.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const scale = Math.min(
          1,
          MAX_LOGO_DIMENSION / Math.max(img.width || 1, img.height || 1)
        );
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        try {
          const pngUrl = canvas.toDataURL('image/png');
          if (pngUrl.length <= MAX_PNG_DATA_URL_LENGTH) {
            resolve(pngUrl);
            return;
          }
          const webpUrl = canvas.toDataURL('image/webp', 0.88);
          resolve(webpUrl.length < pngUrl.length ? webpUrl : pngUrl);
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };

    reader.readAsDataURL(file);
  });
}
