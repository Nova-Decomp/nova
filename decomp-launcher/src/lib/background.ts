import { useState } from 'react';

export type BackgroundSettings = {
    image: string | null;
    brightness: number; // 0 to 100%
    contrast: number; // 0 to 100%
    saturation: number; // 0 to 100%
    blur: number; // 0 to 100%
};

export type AdjustKey = 'brightness' | 'contrast' | 'saturation' | 'blur'; 

export const DEFAULT_BACKGROUND: BackgroundSettings = {
    image: null,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
};

const STORAGE_KEY = "decomp-launcher.background";

function load(): BackgroundSettings {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_BACKGROUND;
        return { ...DEFAULT_BACKGROUND, ...JSON.parse(raw) as Partial<BackgroundSettings> };
    } catch {
        return DEFAULT_BACKGROUND;
    }
}

/** CSS Filter string for the background image!! */
export function bgFilter(s: BackgroundSettings): string {
    return `brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturation}%) blur(${s.blur}px)`;
}

/** shrinks the image and returns a data url small enough to be stored in localStorage */
export function imagetoDataUrl(file: File, maxSize: 1920): Promise<string> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            URL.revokeObjectURL(url);
            if (!ctx) {
                reject(new Error("Image could not be processed"));
                return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg, 0.85'));
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Could not load image"));
        };
        img.src = url;
    });
}

export function useBackground() {
    const [settings, setSettings] = useState<BackgroundSettings>(load);
    const [error, setError] = useState<string | null>(null);

    const commit = (next: BackgroundSettings) => {
        setSettings(next);
        try {
            localStorage.setItem((STORAGE_KEY, JSON.stringify(next));
            setError(null);
        } catch {
            setError("Could not save background settings. Local storage may be full.");
        }
    };

    return {
        settings,
        error,
        setAdjust: (key: AdjustKey, value: number) => commit({ ...settings, [key]: value }),
        setImageFromFile: async (file: File) => {
            const image = await imagetoDataUrl(file);
            commit({ ...settings, image });
        },
        resetAdjustments : () => commit({ ...DEFAULT_BACKGROUND, image: settings.image }),
        removeImage: () => commit(DEFAULT_BACKGROUND),
    };
}

export type BackgroundApi = ReturnType<typeof useBackground>;