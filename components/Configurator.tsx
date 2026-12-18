import { colors, type Settings } from "../data/car";
import { Check, RotateCcw } from "lucide-react";
import { defaults } from "../data/car";
type Props = { settings: Settings; change: (v: Settings) => void; vi: boolean };
export function Configurator({ settings, change, vi }: Props) {
  const t = (en: string, vn: string) => (vi ? vn : en);
  const update = (x: Partial<Settings>) => change({ ...settings, ...x });
  const name = Object.entries(colors).find(
    ([, c]) => c === settings.paint,
  )?.[0];
  return (
    <aside className="config">
      <div className="heading">
        <small>{t("Body paint", "Sơn xe")}</small>
        <button
          aria-label={t("Reset colors", "Đặt lại màu")}
          onClick={() => change(defaults)}
        >
          <RotateCcw />
        </button>
      </div>
      <h3>{name || settings.paint.toUpperCase()}</h3>
      <div className="swatches">
        {Object.entries(colors).map(([label, c]) => (
          <button
            key={c}
            title={label}
            aria-pressed={settings.paint === c}
            onClick={() => update({ paint: c })}
            style={{ backgroundColor: c }}
          >
            {settings.paint === c && <Check />}
          </button>
        ))}
        <input
          aria-label={t("Custom color", "Màu tùy chọn")}
          type="color"
          value={settings.paint}
          onChange={(e) => update({ paint: e.target.value })}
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
    </aside>
  );
}
