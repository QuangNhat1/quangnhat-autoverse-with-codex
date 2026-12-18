"use client";
import dynamic from "next/dynamic";
import { useState, useRef, useEffect } from "react";
import {
  Maximize,
  Minimize,
  ArrowUpRight,
  SlidersHorizontal,
  Box,
  Download,
  Camera,
  EyeOff,
  RotateCcw,
  Sun,
  Moon,
  Orbit as Spin,
  X,
} from "lucide-react";
import Orbit from "../components/Orbit";
import { car, colors } from "../data/car";
import { inspect } from "../components/glb.mjs";
const Viewer = dynamic(() => import("../components/Viewer"), { ssr: false });
export default function Page() {
  const [vi, V] = useState(false),
    [page, P] = useState(0),
    [file, F] = useState<ArrayBuffer>(),
    [loading, L] = useState(""),
    [error, E] = useState(false),
    [ready, R] = useState(false),
    [white, W] = useState(false),
    [spin, S] = useState(false),
    [view, A] = useState({ id: 0 }),
    [paint, C] = useState(""),
    [hidden, H] = useState(false),
    [full, M] = useState(false),
    [photos, G] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const t = (en: string, vn: string) => (vi ? vn : en);
  const nav = vi
    ? ["Trang chủ", "Khám phá", "Tùy chỉnh", "Thông số", "Thư viện"]
    : ["Home", "Explore", "Configurator", "Specifications", "Gallery"];
  useEffect(() => {
    document.documentElement.lang = vi ? "vi" : "en";
  }, [vi]);
  useEffect(() => {
    const f = () => M(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  function fail() {
    H(false);
    E(true);
    R(false);
    F(undefined);
    L("");
  }
  function open(f: File) {
    E(false);
    R(false);
    F(undefined);
    L("0%");
    const reader = new FileReader();
    reader.onprogress = (e) => {
      if (e.lengthComputable) L(Math.floor((100 * e.loaded) / e.total) + "%");
    };
    reader.onerror = fail;
    reader.onload = () => {
      try {
        const bytes = reader.result as ArrayBuffer;
        inspect(bytes);
        if (!document.createElement("canvas").getContext("webgl2"))
          throw Error();
        F(bytes);
        L("100%");
      } catch {
        fail();
      }
    };
    reader.readAsArrayBuffer(f);
  }
  function capture() {
    const canvas = document.querySelector("canvas");
    if (canvas) G((p) => [canvas.toDataURL("image/png"), ...p].slice(0, 6));
  }
  const studio = page === 1 || page === 2;
  useEffect(() => {
    if (!studio) R(false);
  }, [studio]);
  const choose = (
    <button
      className="primary"
      disabled={!!loading}
      onClick={() => input.current?.click()}
    >
      <Box />
      {t("Open local GLB", "Mở GLB trên máy")}
    </button>
  );
  return (
    <main>
      <input
        type="file"
        hidden
        ref={input}
        accept=".glb"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) open(f);
          e.target.value = "";
        }}
      />
      {!hidden && (
        <header>
          <button className="brand" onClick={() => P(0)}>
            <i />
            AUTOVERSE
          </button>
          <nav>
            {nav.map((n, i) => (
              <button
                key={n}
                aria-current={page === i ? "page" : undefined}
                onClick={() => P(i)}
              >
                {n}
              </button>
            ))}
          </nav>
          <div className="flex gap-5">
            <button onClick={() => V(!vi)}>{vi ? "EN" : "VI"}</button>
            {typeof full === "boolean" && (
              <button
                aria-label="Fullscreen"
                onClick={() => {
                  if (document.fullscreenElement) document.exitFullscreen();
                  else
                    document.documentElement
                      .requestFullscreen?.()
                      .catch(() => {});
                }}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
          </div>
        </header>
      )}
      {page === 0 && (
        <section className="hero">
          <Orbit />
          <div className="copy">
            <small>01 &nbsp; / &nbsp; SUPER SERIES</small>
            <h1>
              {car.brand}
              <br />
              <em>{car.model}</em>
            </h1>
            <p>{t("The Art of Performance", "Nghệ thuật hiệu suất")}</p>
            <div className="flex flex-wrap gap-3">
              <button className="primary" onClick={() => P(1)}>
                {t("Explore in 3D", "Khám phá 3D")}
                <ArrowUpRight />
              </button>
              <button className="secondary" onClick={() => P(2)}>
                <SlidersHorizontal />
                {t("Configure Your 720S", "Tùy chỉnh 720S")}
              </button>
            </div>
          </div>
        </section>
      )}
      {page === 3 && (
        <section className="content">
          <small>
            {car.brand} / {car.model}
          </small>
          <h2>{nav[3]}</h2>
        </section>
      )}
      {(page === 0 || page === 3) && (
        <footer>
          <div className="stats">
            {car.specs.map(([en, vn, n, u]) => (
              <div key={en}>
                <span>{t(en, vn)}</span>
                <strong>
                  {n} <b>{u}</b>
                </strong>
              </div>
            ))}
          </div>
          <p>
            {t(
              "Project brief · Pending manufacturer verification",
              "Theo đề bài · Chờ xác minh từ hãng",
            )}
          </p>
        </footer>
      )}
      {studio && (
        <section className={"studio " + (white && ready ? "white" : "")}>
          {file && (
            <Viewer
              bytes={file}
              white={white}
              spin={spin}
              view={view}
              paint={paint}
              targets={car.paintMaterials}
              onReady={() => {
                R(true);
                L("");
              }}
              onFail={fail}
            />
          )}
          {!ready && (
            <div className="prompt">
              <small>720S / {nav[page]}</small>
              <h2>{loading || t("Local studio", "Studio cục bộ")}</h2>
              <p role="status">
                {error
                  ? t(
                      "Check WebGL 2 and your embedded GLB file.",
                      "Kiểm tra WebGL 2 và tệp GLB có tài nguyên nhúng.",
                    )
                  : loading
                    ? t(
                        "File read · Preparing scene",
                        "Đọc tệp · Đang dựng cảnh",
                      )
                    : t(
                        "Select the original 720S in GLB format. The file stays on this device.",
                        "Chọn bản GLB gốc của 720S. Tệp chỉ được xử lý trên thiết bị này.",
                      )}
              </p>
              {choose}
            </div>
          )}
          {ready && !hidden && (
            <>
              <div className="toolbar">
                {choose}
                <button title="Reset" onClick={() => A({ id: 0 })}>
                  <RotateCcw />
                </button>
                <select
                  aria-label="Camera"
                  value={view.id}
                  onChange={(e) => A({ id: +e.target.value })}
                >
                  {["Perspective", "+Z", "+X", "−Z", "−X", "Top", "−X −Z"].map(
                    (s, i) => (
                      <option key={s} value={i}>
                        {s}
                      </option>
                    ),
                  )}
                </select>
                <button
                  title="Auto rotation"
                  aria-pressed={spin}
                  onClick={() => S(!spin)}
                >
                  <Spin />
                </button>
                <button title="Studio" onClick={() => W(!white)}>
                  {white ? <Moon /> : <Sun />}
                </button>
                <button title="Photo" onClick={capture}>
                  <Camera />
                  {photos.length}
                </button>
                <button title="Hide UI" onClick={() => H(true)}>
                  <EyeOff />
                </button>
              </div>
              {page === 2 && (
                <aside>
                  {car.paintMaterials.length
                    ? Object.entries(colors).map(([name, c]) => (
                        <button
                          key={name}
                          title={name}
                          style={{ background: c, width: 32, height: 32 }}
                          onClick={() => C(c)}
                        />
                      ))
                    : t(
                        "Paint and controls unavailable until model mapping is verified.",
                        "Chưa hỗ trợ đổi sơn và điều khiển khi chưa xác minh bộ phận xe.",
                      )}
                </aside>
              )}
            </>
          )}
          {hidden && (
            <button
              className="exit"
              aria-label="Show UI"
              onClick={() => H(false)}
            >
              <X />
            </button>
          )}
        </section>
      )}
      {page === 4 && (
        <section className="content">
          <small>720S / PNG</small>
          <h2>{nav[4]}</h2>
          {!photos.length && (
            <button className="primary" onClick={() => P(1)}>
              <Camera />
              {t("Open studio to take photos", "Mở studio để chụp ảnh")}
            </button>
          )}
          <div className="grid gap-4 md:grid-cols-3">
            {photos.map((url, i) => (
              <a key={i} download="AutoVerse.png" href={url}>
                <img src={url} alt={"720S " + (i + 1)} />
                <Download />
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
