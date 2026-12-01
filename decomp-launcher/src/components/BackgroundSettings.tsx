import { useRef, useState } from "react";
import { bgFilter, type AdjustKey, type BackgroundApi } from "@/lib/background";

const SLIDERS: { key: AdjustKey, label: string, min: number, max: number, unit: string }[] = [
    { key:  "brightness", label: "Brightness", min: 0, max: 200, unit: "%" },
    { key:  "contrast", label: "Contrast", min: 0, max: 200, unit: "%" },
    { key:  "saturation", label: "Saturation", min: 0, max: 200, unit: "%" },
    { key:  "blur", label: "Blur", min: 0, max: 100, unit: "px" },
];

export function BackgroundSettings({ api }: { api: BackgroundApi }) {
    const fileInput = useRef<HTMLInputElement>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const { settings } = api;

    const pick = async (file: File | undefined) => {
        if (!file) return;
        try {
            await api.setImageFromFile(file);
            setLoadError(null);
        } catch (e) {
            setLoadError(e instanceof Error ? e.message : "Could not load image, try again later.");
        }
    };

    return (
        <section className="background-settings">
            <h3>Background Settings</h3>

            <div className="bg-preview">
                {settings.image ? (
                    <div
                        className="bg-preview-image"
                        style={{ backgroundImage: `url(${settings.image})`, filter: bgFilter(settings) }}
                    />
                ) : (
                    <span className="muted">No background image</span>
                )}
            </div>

            <div className="row">
                <button onClick={() => fileInput.current?.click()}>Choose Image...</button>
                <button onClick={api.removeImage} disabled={!settings.image}>Remove Image</button>
                <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                        void pick(e.target.files?.[0]);
                        e.target.value = "";
                    }}
                />
            </div>

            {SLIDERS.map((s) => (
                <label className="slider" key={s.key}>
                    <span>{s.label}</span>
                    <input
                        type="range"
                        min={s.min}
                        max={s.max} 
                        value={settings[s.key]}
                        disabled={!settings.image}
                        onChange={(e) => api.setAdjust(s.key, Number(e.target.value))}
                        />
                        <span className="sliderVal">{settings[s.key]}{s.unit}</span>
                    </label>
            ))}

            <div className="row">
                <button onClick={api.resetAdjustments} disabled={!settings.image}>Reset Adjustments</button>
            </div>

            {(loadError ?? api.error) && <p className="error">{loadError ?? api.error}</p>}
        </section>  
    );
}