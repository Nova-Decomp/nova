import { useState } from "react";
import { bgFilter, type AdjustKey, type BackgroundApi } from "@/lib/background";

const SLIDERS: { key: AdjustKey; label: string; min: number; max: number; unit: string }[] = [
  { key: "brightness", label: "Brightness", min: 0, max: 200, unit: "%" },
  { key: "contrast", label: "Contrast", min: 0, max: 200, unit: "%" },
  { key: "saturation", label: "Saturation", min: 0, max: 200, unit: "%" },
  { key: "blur", label: "Blur", min: 0, max: 20, unit: "px" },
];

export function BackgroundSettings({ bg }: { bg: BackgroundApi }) {
  const [loadError, setLoadError] = useState<string | null>(null);
  const { settings } = bg;

  const pick = async (file: File | undefined) => {
    console.log("[background] file picked:", file?.name, file?.type, file?.size);
    if (!file) return;
    try {
      await bg.setImageFromFile(file);
      setLoadError(null);
    } catch (e) {
      console.error("[background] failed:", e);
      setLoadError(e instanceof Error ? e.message : "Could not load this image.");
    }
  };

  return (
    <section className="bg-settings">
      <h3>Library background</h3>

      <div className="bg-preview">
        {settings.image ? (
          <div
            className="bg-preview-img"
            style={{ backgroundImage: `url(${settings.image})`, filter: bgFilter(settings) }}
          />
        ) : (
          <span className="muted">No image selected</span>
        )}
      </div>

      <div className="row">
        <div className="file-btn">
          Choose image…
          <input
            type="file"
            accept="image/*"
            className="file-input"
            onClick={() => console.log("[background] input clicked")}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void pick(file);
            }}
          />
        </div>
        <button onClick={bg.removeImage} disabled={!settings.image}>
          Remove
        </button>
      </div>

      {!settings.image && <p className="muted">Choose an image to enable the adjustments.</p>}

      {SLIDERS.map((s) => (
        <label className="slider" key={s.key}>
          <span>{s.label}</span>
          <input
            type="range"
            min={s.min}
            max={s.max}
            value={settings[s.key]}
            disabled={!settings.image}
            onChange={(e) => bg.setAdjust(s.key, Number(e.target.value))}
          />
          <span className="slider-val">
            {settings[s.key]}
            {s.unit}
          </span>
        </label>
      ))}

      <div className="row">
        <button onClick={bg.resetAdjustments} disabled={!settings.image}>
          Reset adjustments
        </button>
      </div>

      {(loadError ?? bg.error) && <p className="error-text">{loadError ?? bg.error}</p>}
    </section>
  );
}