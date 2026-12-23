/**
 * Client-side image compression before uploading to Supabase Storage.
 * Keeps PDFs, GIFs, SVGs, and already-small images untouched.
 */
export async function compressImageFile(
    file: File,
    options: { maxDimension?: number; quality?: number; minBytesToCompress?: number } = {},
): Promise<File> {
    if (typeof window === "undefined") return file;
    const { maxDimension = 1920, quality = 0.82, minBytesToCompress = 220 * 1024 } = options;

    if (!file.type.startsWith("image/")) return file;
    if (file.type === "image/svg+xml" || file.type === "image/gif") return file;
    if (file.size < minBytesToCompress) return file;

    return new Promise<File>((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new window.Image();

        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            try {
                let { width, height } = img;
                if (width > maxDimension || height > maxDimension) {
                    const ratio = Math.min(maxDimension / width, maxDimension / height);
                    width = Math.max(1, Math.round(width * ratio));
                    height = Math.max(1, Math.round(height * ratio));
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    resolve(file);
                    return;
                }
                ctx.drawImage(img, 0, 0, width, height);

                const outputType = "image/webp";
                canvas.toBlob(
                    (blob) => {
                        if (!blob || blob.size >= file.size) {
                            resolve(file);
                            return;
                        }
                        const baseName = file.name.replace(/\.[^/.]+$/, "");
                        resolve(new File([blob], `${baseName}.webp`, { type: outputType }));
                    },
                    outputType,
                    quality,
                );
            } catch {
                resolve(file);
            }
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(file);
        };

        img.src = objectUrl;
    });
}
