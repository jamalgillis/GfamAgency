export const LOGO_MAX_EDGE = 1024;
export const LOGO_MAX_BYTES = 1024 * 1024;
export const LOGO_SOURCE_MAX_BYTES = 10 * 1024 * 1024;

export async function convertLogoToWebP(file: File): Promise<ArrayBuffer> {
  if (file.size > LOGO_SOURCE_MAX_BYTES) {
    throw new Error("Choose an image under 10 MB.");
  }

  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, LOGO_MAX_EDGE / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image conversion is unavailable in this browser.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.9);
    });
    if (blob?.type !== "image/webp") {
      throw new Error("This browser could not convert the logo to WebP.");
    }
    if (blob.size > LOGO_MAX_BYTES) throw new Error("Choose a smaller logo image.");
    return await blob.arrayBuffer();
  } finally {
    image.close();
  }
}
