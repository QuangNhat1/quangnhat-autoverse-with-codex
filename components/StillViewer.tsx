import { useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { colors } from "../data/car";

import gallery from "../data/gallery.json";
const { angles, finishes } = gallery;

export function renderUrl(name: string) {
  const path = "/models/views/" + name + ".webp";
  const embedded = document.getElementById(path)?.textContent;
  return embedded ? "data:image/webp;base64," + embedded : path;
}

// Only used if WebGL 2 cannot be created. Every frame is an actual render
// of the supplied vehicle. Never pretend these are live camera controls.
export function StillViewer({ page, vi }: { page: number; vi: boolean }) {
  const [index, select] = useState(0);
  const palette = page === 2;
  const frame = palette ? finishes[index] : angles[index][0];
  const title = palette
    ? Object.keys(colors)[index]
    : angles[index][vi ? 2 : 1];
  const src = renderUrl(frame);
  const count = palette ? finishes.length : angles.length;
  return (
    <div className="stills">
      <img src={src} alt={"McLaren 720S · " + title} draggable={false} />
      {page !== 0 && (
        <>
          <small>
            {vi
              ? "Ảnh kết xuất · WebGL 2 không khả dụng"
              : "Rendered views · WebGL 2 unavailable"}
          </small>
          <div className="still-controls">
            {palette && (
              <div className="swatches">
                {Object.entries(colors).map(([name, c], i) => (
                  <button
                    key={c}
                    title={name}
                    aria-pressed={index === i}
                    style={{ background: c }}
                    onClick={() => select(i)}
                  />
                ))}
              </div>
            )}
            <div className="still-row">
              <button
                aria-label={vi ? "Trước" : "Previous"}
                onClick={() => select((index + count - 1) % count)}
              >
                <ChevronLeft />
              </button>
              <div aria-live="polite">
                <span>
                  {index + 1} / {count}
                </span>
                {title}
              </div>
              <button
                aria-label={vi ? "Tiếp" : "Next"}
                onClick={() => select((index + 1) % count)}
              >
                <ChevronRight />
              </button>
              <a
                href={src}
                download={"720S-" + frame + ".webp"}
                aria-label={vi ? "Tải ảnh" : "Download image"}
              >
                <Download />
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function RenderGallery({ vi }: { vi: boolean }) {
  const frames = [
    ...angles,
    ...finishes
      .slice(1)
      .map((key, i) => [
        key,
        Object.keys(colors)[i + 1],
        Object.keys(colors)[i + 1],
      ]),
  ];
  const [available, setAvailable] = useState(true);
  if (!available) return null;
  return (
    <>
      <small className="mt-6">
        {vi ? "Ảnh kết xuất từ mô hình" : "Model renders"}
      </small>
      <div className="render-grid">
        {frames.map(([key, en, vn]) => {
          const src = renderUrl(key);
          return (
            <a key={key} href={src} download={"720S-" + key + ".webp"}>
              <img
                loading="lazy"
                onError={() => setAvailable(false)}
                src={src}
                alt={"720S · " + (vi ? vn : en)}
              />
              <div>
                {vi ? vn : en}
                <Download />
              </div>
            </a>
          );
        })}
      </div>
    </>
  );
}
