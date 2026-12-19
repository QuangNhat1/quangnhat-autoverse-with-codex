import { colors, sourcePaint, defaults, type Settings } from "../data/car";
import { Check, RotateCcw } from "lucide-react";
type Props = {
  settings: Settings;
  change: (v: Settings) => void;
  vi: boolean;
  fromBlend: boolean;
};
export function Configurator({ settings, change, vi, fromBlend }: Props) {
  const t = (en: string, vn: string) => (vi ? vn : en);
  const update = (x: Partial<Settings>) => change({ ...settings, ...x });
  const original = settings.finish === "source";
  const paint = (color: string) =>
    update({ paint: color, finish: original ? "gloss" : settings.finish });
  const name = Object.entries(colors).find(
    ([, c]) => c === settings.paint,
  )?.[0];
  return (
    <aside className="config">
      <div className="heading">
        <small>{t("Body paint", "Sơn xe")}</small>
        {fromBlend && (
          <button
            className="original"
            aria-pressed={original}
            onClick={() => update(sourcePaint)}
          >
            {t("Source paint", "Sơn gốc")}
          </button>
        )}
        <button
          aria-label={t("Reset configuration", "Đặt lại cấu hình")}
          onClick={() => change(defaults)}
        >
          <RotateCcw />
        </button>
      </div>
      <h3>
        {original
          ? t("Cycles orange", "Cam Cycles")
          : name || settings.paint.toUpperCase()}
      </h3>
      <div className="swatches">
        {Object.entries(colors).map(([label, c]) => (
          <button
            key={c}
            title={label}
            aria-pressed={settings.paint === c}
            onClick={() => paint(c)}
            style={{ backgroundColor: c }}
          >
            {settings.paint === c && <Check />}
          </button>
        ))}
        <input
          aria-label={t("Custom color", "Màu tùy chọn")}
          type="color"
          value={settings.paint}
          onChange={(e) => paint(e.target.value)}
        />
      </div>
      <div className="finish">
        {[
          ["gloss", "Gloss", "Bóng"],
          ["matte", "Matte", "Mờ"],
          ["metal", "Metallic", "Ánh kim"],
        ].map(([id, en, vn]) => (
          <button
            aria-pressed={settings.finish === id}
            key={id}
            onClick={() => update({ finish: id })}
          >
            {t(en, vn)}
          </button>
        ))}
      </div>
      <div className="details">
        {(["rims", "calipers"] as const).map((k) => (
          <label key={k}>
            {k === "rims"
              ? t("Wheels", "Mâm xe")
              : t("Brake calipers", "Cùm phanh")}
            <input
              type="color"
              value={settings[k]}
              onChange={(e) => update({ [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {fromBlend && (
        <div className="wheel-control">
          <label>
            {t("Wheel rotation", "Xoay bánh")}
            <input
              type="range"
              min={0}
              max={360}
              value={settings.wheelAngle}
              onChange={(e) => update({ wheelAngle: Number(e.target.value) })}
            />
            <output>{settings.wheelAngle}°</output>
          </label>
        </div>
      )}
      <button
        className="signal"
        aria-pressed={settings.signals}
        onClick={() => update({ signals: !settings.signals })}
      >
        {t("Front side signals", "Xi nhan bên hông trước")}
        <span>{settings.signals ? t("On", "Bật") : t("Off", "Tắt")}</span>
      </button>
    </aside>
  );
}
