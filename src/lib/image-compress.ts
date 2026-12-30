import imageCompression from "browser-image-compression";

export type CompressedImage = {
  file: File;
  width: number;
  height: number;
  bytes: number;
};

/**
 * Compresses an image in a web worker:
 * - max dimension 1200px
 * - target ~150KB WebP
 * - returns actual output dimensions
 */
export async function compressImage(file: File): Promise<CompressedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only images are allowed");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Image too large (max 10MB)");
  }

  const compressed = await imageCompression(file, {
    maxSizeMB: 0.15,
    maxWidthOrHeight: 1200,
    useWebWorker: true,
    fileType: "image/webp",
    initialQuality: 0.82,
  });

  // Read dimensions
  const { width, height } = await getImageDims(compressed);

  return {
    file: compressed,
    width,
    height,
    bytes: compressed.size,
  };
}

function getImageDims(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 0, height: 0 });
    };
    img.src = url;
  });
}