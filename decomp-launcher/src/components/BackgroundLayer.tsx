import { bgFilter, type BackgroundSettings } from "@/lib/background";

export function BackgroundLayer({ settings }: { settings: BackgroundSettings }) {
  if (!settings.image) return null;
  return (
    <div
      className="bg-layer"
      style={{
        backgroundImage: `url(${settings.image})`,
        filter: bgFilter(settings),
        inset: -(settings.blur * 2), // oversize it so blurred edges don't show
      }}
    />
  );
}