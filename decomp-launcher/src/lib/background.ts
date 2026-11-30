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