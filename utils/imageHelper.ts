/* eslint-env browser, node */
/* global File, console */

import imageCompression from 'browser-image-compression';

/**
 * Validates file size and format constraints for upload.
 */
export function validateImage(file: File): { isValid: boolean; error?: string } {
    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

    if (!ALLOWED_TYPES.includes(file.type)) {
        return {
            isValid: false,
            error: "Format de fichier non supporté. Veuillez utiliser du JPG, PNG, WebP ou GIF."
        };
    }

    if (file.size > MAX_FILE_SIZE) {
        return {
            isValid: false,
            error: "Le fichier dépasse la taille de 5 Mo autorisée."
        };
    }

    return { isValid: true };
}

/**
 * Compresses an image and converts it automatically to modern WEBP format.
 */
export async function compressAndConvertToWebP(file: File, maxSizeMB: number = 1): Promise<File> {
    const { isValid, error } = validateImage(file);
    if (!isValid) {
        throw new Error(error || "Fichier invalide.");
    }

    // GIF optimization doesn't convert to webp preserving animation easily, skip if it's gif
    if (file.type === 'image/gif') {
        return file;
    }

    const options = {
        maxSizeMB: maxSizeMB,
        maxWidthOrHeight: 1600,
        useWebWorker: false,
        fileType: 'image/webp'
    };

    try {
        const compressedFile = await imageCompression(file, options);
        const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        
        // Wrap as .webp File object
        return new File([compressedFile], `${nameWithoutExt}.webp`, {
            type: 'image/webp',
            lastModified: Date.now()
        });
    } catch (err) {
        console.error("Erreur durant la compression de l'image:", err);
        // Fallback to original file
        return file;
    }
}

export interface ProcessedImages {
    original: File;
    medium: File;
    thumbnail: File;
}

/**
 * Generates original (1600px), medium (800px), and thumbnail (300px) versions of an image, all in WebP.
 */
export async function generateAllSizesAndWebP(file: File): Promise<ProcessedImages> {
    const { isValid, error } = validateImage(file);
    if (!isValid) {
        throw new Error(error || "Fichier invalide.");
    }

    const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;

    // For non-gif images, do conversion and multi-sizes
    if (file.type !== 'image/gif') {
        try {
            // 1. Original (MaxSize 1.5MB, MaxWidthOrHeight 1600)
            const originalCompressed = await imageCompression(file, {
                maxSizeMB: 1.5,
                maxWidthOrHeight: 1600,
                useWebWorker: false,
                fileType: 'image/webp'
            });
            const originalFile = new File([originalCompressed], `${nameWithoutExt}.webp`, { type: 'image/webp' });

            // 2. Medium (MaxSize 0.5MB, MaxWidthOrHeight 800)
            const mediumCompressed = await imageCompression(file, {
                maxSizeMB: 0.5,
                maxWidthOrHeight: 800,
                useWebWorker: false,
                fileType: 'image/webp'
            });
            const mediumFile = new File([mediumCompressed], `${nameWithoutExt}_medium.webp`, { type: 'image/webp' });

            // 3. Thumbnail (MaxSize 0.12MB, MaxWidthOrHeight 300)
            const thumbnailCompressed = await imageCompression(file, {
                maxSizeMB: 0.12,
                maxWidthOrHeight: 300,
                useWebWorker: false,
                fileType: 'image/webp'
            });
            const thumbnailFile = new File([thumbnailCompressed], `${nameWithoutExt}_thumbnail.webp`, { type: 'image/webp' });

            return { original: originalFile, medium: mediumFile, thumbnail: thumbnailFile };
        } catch (err) {
            console.error("Erreur durant la génération multi-tailles:", err);
            // Fallback
            return { original: file, medium: file, thumbnail: file };
        }
    } else {
        // If it's a GIF, keep the GIF intact for all versions
        return { original: file, medium: file, thumbnail: file };
    }
}

/**
 * Resolves different sizes for a given image URL uploaded with our pattern.
 * If the image is not a webp or doesn't match our pattern, returns the original URL.
 */
export function getProductImageSize(url: string | null | undefined, size: 'original' | 'medium' | 'thumbnail'): string {
    if (!url) return '';
    if (!url.endsWith('.webp') || url.includes('_medium') || url.includes('_thumbnail')) {
        return url;
    }
    if (size === 'medium') {
        return url.replace('.webp', '_medium.webp');
    }
    if (size === 'thumbnail') {
        return url.replace('.webp', '_thumbnail.webp');
    }
    return url;
}
