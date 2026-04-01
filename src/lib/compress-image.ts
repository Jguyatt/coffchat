/**
 * Browser-only: resize wide screenshots and re-encode as JPEG to keep API payloads small.
 */
export async function fileToCompressedBase64(
  file: File,
  maxWidth = 1400,
  quality = 0.82
): Promise<{ base64: string; mimeType: string }> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  let w = bitmap.width;
  let h = bitmap.height;
  if (w > maxWidth) {
    h = Math.round((h * maxWidth) / w);
    w = maxWidth;
  }
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(bitmap, 0, 0, w, h);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not encode image"))),
      "image/jpeg",
      quality
    );
  });
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const s = reader.result as string;
      const i = s.indexOf("base64,");
      const base64 = i >= 0 ? s.slice(i + 7) : s;
      resolve({ base64, mimeType: "image/jpeg" });
    };
    reader.onerror = () => reject(new Error("Read failed"));
    reader.readAsDataURL(blob);
  });
}
