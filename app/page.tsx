"use client";
import { useState, useRef, useEffect, lazy, Suspense } from "react";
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
  CircleDot,
  Flashlight,
  Lightbulb,
  ChevronRight,
  Move3D,
} from "lucide-react";
import { car, defaults, lighting, type Light } from "../data/car";
import {
  StillViewer,
  RenderGallery,
  renderUrl,
} from "../components/StillViewer";
import { views } from "../data/views";
import { loadAsset, type Asset, type Source } from "../components/assets";
import { Configurator } from "../components/Configurator";
const Viewer = lazy(() => import("../components/Viewer"));

const previousCar = { ...car, points: car.points.slice(0, 5), wheelPivots: [] };

export default function Page() {
  const [vi, setVi] = useState(false),
    [page, navigate] = useState(0),
    [softwareGPU, setSoftwareGPU] = useState(false),
    [asset, setAsset] = useState<Asset>(),
    [source, setSource] = useState<{ input: Source }>(),
    [progress, setProgress] = useState(0),
    [error, setError] = useState(false),
    [ready, setReady] = useState(false),
    [light, setLight] = useState<Light>("studio"),
    [stills, setStills] = useState(false),
    [white, setWhite] = useState(false),
    [spin, setSpin] = useState(false),
    [view, setView] = useState({ id: 0 }),
    [settings, configure] = useState(defaults),
    [hidden, hide] = useState(false),
    [full, setFull] = useState(false),
    [photos, setPhotos] = useState<string[]>([]),
    [showPoints, setPoints] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    markers = useRef<HTMLDivElement>(null);
  const t = (en: string, vn: string) => (vi ? vn : en);
  const nav = vi
    ? ["Trang chủ", "Khám phá", "Tùy chỉnh", "Thông số", "Thư viện"]
    : ["Home", "Explore", "Configurator", "Specifications", "Gallery"];
  if (stills) {
    nav[2] = t("Colors", "Màu xe");
    nav[4] = t("Photos", "Ảnh xe");
  }
  const hero = page === 0,
    studio = page === 1 || page === 2,
    config = page === 2,
    known = !!asset?.trusted,
    vehicle = asset?.fromBlend ? car : previousCar,
    focus = known ? vehicle.points[view.id - views.length] : undefined;
  const points = showPoints && page === 1 && known && !focus && !hidden;
  useEffect(() => {
    document.documentElement.lang = vi ? "vi" : "en";
  }, [vi]);
  useEffect(() => {
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) {
      const poster = new Image();
      poster.onload = () => setStills(true);
      poster.onerror = fail;
      poster.src = renderUrl("orange");

      return () => {
        poster.onload = poster.onerror = null;
      };
    }
    const debug = context.getExtension("WEBGL_debug_renderer_info");
    const software =
      debug &&
      /swiftshader|llvmpipe|software rasterizer/i.test(
        context.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      );
    context.getExtension("WEBGL_lose_context")?.loseContext();
    setSoftwareGPU(!!software);
    setSource({
      input: software
        ? "low"
        : window.matchMedia("(max-width: 900px)").matches
          ? "medium"
          : "high",
    });
  }, []);
  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide(false);
    };
    document.addEventListener("fullscreenchange", f);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("fullscreenchange", f);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  function fail() {
    hide(false);
    setError(true);
    setReady(false);
    setAsset(undefined);
  }
  function open(value: Source) {
    setSpin(false);
    setError(false);
    setReady(false);
    setAsset(undefined);
    setProgress(0);
    setSource({ input: value });
  }
  useEffect(() => {
    if (!source) return;
    const controller = new AbortController();

    loadAsset(source.input, controller.signal, setProgress)
      .then((a) => {
        if (!controller.signal.aborted) setAsset(a);
      })
      .catch(() => {
        if (!controller.signal.aborted) fail();
      });
    return () => controller.abort();
  }, [source]);
  function preset(id: number) {
    setSpin(false);
    setView({ id });
  }
  function go(id: number) {
    if (id === 0 && asset && !known) open("medium");
    if (id === 0 || hero || focus) preset(0);
    if (id !== 1) setPoints(false);
    navigate(id);
  }
  function capture() {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    setPhotos((old) => [url, ...old].slice(0, 6));
  }
  const choose = (
    <button
      title={t("Open local GLB", "Mở GLB trên máy")}
      onClick={() => input.current?.click()}
    >
      <Box />
      {!ready && t("Open local GLB", "Mở GLB trên máy")}
    </button>
  );
  const quality = (
    <select
      aria-label={t("Quality", "Chất lượng")}
      value={asset?.version || "local"}
      onChange={(e) =>
        open(
          e.target.value === "medium"
            ? "medium"
            : e.target.value === "low"
              ? "low"
              : "high",
        )
      }
    >
      {(!known || asset?.version === "ultra") && (
        <option value={asset?.version || "local"} disabled>
          {asset?.version === "ultra" ? "Ultra" : t("Local", "Tệp")}
        </option>
      )}
      <option value="high">{t("High", "Cao")}</option>
      <option value="medium">{t("Medium", "Vừa")}</option>
      <option value="low">{t("Low", "Nhẹ")}</option>
    </select>
  );
  return (
    <main>
      <input
        type="file"
        hidden
        ref={input}
        accept=".glb"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            if (hero) navigate(1);
            preset(0);
            open(file);
          }
          e.target.value = "";
        }}
      />
      {!hidden && (
        <header>
          <button className="brand" onClick={() => go(0)}>
            <i />
            AUTOVERSE
          </button>
          <nav>
            {nav.map((item, i) => (
              <button
                key={i}
                aria-current={page === i ? "page" : undefined}
                onClick={() => go(i)}
              >
                {item}
              </button>
            ))}
          </nav>
          <div className="flex gap-5">
            <button onClick={() => setVi(!vi)}>{vi ? "EN" : "VI"}</button>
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
          </div>
        </header>
      )}
      <section
        className={
          "stage " +
          (hero ? "hero " : "studio ") +
          (config && !stills ? "custom " : "") +
          (white && ready && !hero ? "white " : "") +
          (page > 2 ? "away" : "")
        }
      >
        <div className="viewport">
          {stills && page < 3 && <StillViewer key={page} vi={vi} page={page} />}
          {asset && (
            <Suspense fallback={null}>
              <Viewer
                bytes={asset.bytes}
                white={white && !hero}
                spin={spin && studio}
                hero={hero}
                config={config && !hidden}
                view={view}
                settings={settings}
                vehicle={vehicle}
                lighting={asset.fromBlend && !hero ? light : "studio"}
                known={known}
                softwareGPU={softwareGPU}
                markers={markers}
                showPoints={points}
                onReady={() => setReady(true)}
                onFail={fail}
              />
            </Suspense>
          )}
          {points && (
            <div className="markers" ref={markers}>
              {vehicle.points.map(({ name }, i) => (
                <button
                  key={i}
                  title={t(...name)}
                  onClick={() => preset(i + views.length)}
                >
                  <CircleDot />
                </button>
              ))}
            </div>
          )}
          {!ready && !stills && (
            <div className="prompt" role="status">
              {error ? (
                <>
                  <h3>
                    {t(
                      "Check WebGL 2 and your embedded GLB file.",
                      "Kiểm tra WebGL 2 và tệp GLB có tài nguyên nhúng.",
                    )}
                  </h3>
                  <div className="flex flex-wrap justify-center gap-4">
                    {choose}
                    <button onClick={() => open("low")}>
                      {t("Retry 720S", "Tải lại 720S")}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <small>
                    {progress === 100
                      ? t("Preparing scene", "Đang dựng cảnh")
                      : t("Loading model", "Đang tải mô hình")}{" "}
                    · {progress}%
                  </small>
                  <progress max="100" value={progress} />
                </>
              )}
            </div>
          )}
        </div>
        {hero && (
          <div className="copy">
            <small>01 &nbsp; / &nbsp; SUPER SERIES</small>
            <h1>
              {car.brand}
              <br />
              <em>{car.model}</em>
            </h1>
            <p>{t("The Art of Performance", "Nghệ thuật hiệu suất")}</p>
            <div className="actions">
              <button className="primary" onClick={() => go(1)}>
                {stills
                  ? t("View angles", "Xem góc xe")
                  : t("Explore in 3D", "Khám phá 3D")}
                <ArrowUpRight />
              </button>
              <button className="secondary" onClick={() => go(2)}>
                <SlidersHorizontal />
                {stills
                  ? t("Paint colors", "Màu sơn")
                  : t("Configure Your 720S", "Tùy chỉnh 720S")}
              </button>
            </div>
          </div>
        )}
        {stills && hero && (
          <div className="heroHint still-hint">
            {t(
              "Photo mode · Enable WebGL 2 for live 3D",
              "Chế độ ảnh · Bật WebGL 2 để xem 3D",
            )}
          </div>
        )}
        {ready && hero && (
          <div className="heroHint">
            <Move3D />
            {t("Drag to rotate", "Kéo để xoay")}
          </div>
        )}
        {studio && ready && !hidden && (
          <>
            <div className="topbar">
              <button title={t("Home", "Trang chủ")} onClick={() => go(0)}>
                {known ? "McLaren 720S" : t("Local GLB", "GLB cục bộ")}
              </button>
              {quality}
              {asset?.fromBlend && (
                <select
                  className="lighting"
                  aria-label={t("Lighting", "Ánh sáng")}
                  value={light}
                  onChange={(e) => setLight(e.target.value as Light)}
                >
                  {Object.entries(lighting).map(([key, option]) => (
                    <option key={key} value={key}>
                      {option.name}
                    </option>
                  ))}
                </select>
              )}
              {choose}
            </div>
            {config &&
              (known ? (
                <Configurator
                  fromBlend={!!asset?.fromBlend}
                  settings={settings}
                  change={configure}
                  vi={vi}
                />
              ) : (
                <aside>
                  {t(
                    "Colors require a verified 720S export.",
                    "Cần bản 720S đã xác minh để đổi màu.",
                  )}
                </aside>
              ))}
            {focus && !config && (
              <aside className="focus">
                <div className="heading">
                  <h3>{t(...focus.name)}</h3>
                  <button
                    aria-label={t("Back", "Quay lại")}
                    onClick={() => preset(0)}
                  >
                    <X />
                  </button>
                </div>
                <p>{t(...focus.description)}</p>
              </aside>
            )}
            <div className="toolbar">
              <button title="Reset" onClick={() => preset(0)}>
                <RotateCcw />
              </button>
              <select
                aria-label="Camera"
                value={view.id}
                onChange={(e) => preset(+e.target.value)}
              >
                {views.map((v, i) => (
                  <option key={i} value={i}>
                    {known
                      ? t(...v.name)
                      : ["Perspective", "+Z", "+X", "−Z", "Rear ¾", "Top"][i]}
                  </option>
                ))}
                {known &&
                  vehicle.points.map((p, i) => (
                    <option key={i} value={i + views.length}>
                      {t(...p.name)}
                    </option>
                  ))}
              </select>
              <button
                title={t("Auto rotation", "Tự xoay")}
                aria-pressed={spin}
                onClick={() => setSpin(!spin)}
              >
                <Spin />
              </button>
              <button title="Studio" onClick={() => setWhite(!white)}>
                {white ? <Moon /> : <Sun />}
              </button>
              {known && (
                <>
                  {!config && (
                    <button
                      title={t("Hotspots", "Điểm tương tác")}
                      aria-pressed={showPoints}
                      onClick={() => {
                        setPoints(!showPoints);
                        preset(0);
                      }}
                    >
                      <CircleDot />
                    </button>
                  )}
                  <button
                    title={t("Headlights", "Đèn trước")}
                    aria-pressed={settings.headlights}
                    onClick={() =>
                      configure({
                        ...settings,
                        headlights: !settings.headlights,
                      })
                    }
                  >
                    <Flashlight />
                  </button>
                  <button
                    title={t("Tail lights", "Đèn sau")}
                    aria-pressed={settings.tails}
                    onClick={() =>
                      configure({ ...settings, tails: !settings.tails })
                    }
                  >
                    <Lightbulb />
                  </button>
                </>
              )}
              <button title={t("Photo", "Chụp ảnh")} onClick={capture}>
                <Camera />
                {photos.length || ""}
              </button>
              <button
                title={t("Hide UI", "Ẩn giao diện")}
                onClick={() => hide(true)}
              >
                <EyeOff />
              </button>
            </div>
          </>
        )}
        {hidden && (
          <button
            className="exit"
            aria-label="Show UI"
            onClick={() => hide(false)}
          >
            <X />
          </button>
        )}
      </section>
      {page === 3 && (
        <section className="content">
          <small>
            {car.brand} / {car.model}
          </small>
          <h2>{nav[3]}</h2>
          <button className="secondary" onClick={() => go(1)}>
            {nav[1]}
            <ChevronRight />
          </button>
        </section>
      )}
      {(hero || page === 3) && (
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
      {page === 4 && (
        <section className="content">
          <small>720S / {stills ? "WEBP" : "PNG"}</small>
          <h2>{nav[4]}</h2>
          <button className="primary" onClick={() => go(1)}>
            <Camera />
            {stills
              ? t("View angles", "Xem góc xe")
              : t("Open studio to take photos", "Mở studio để chụp ảnh")}
          </button>
          <div className="grid gap-4 md:grid-cols-3 mt-5">
            {photos.map((url, i) => (
              <a key={i} download={"AutoVerse-" + (i + 1) + ".png"} href={url}>
                <img src={url} alt={"720S " + (i + 1)} />
                <Download />
              </a>
            ))}
          </div>
          {(stills || asset?.fromBlend) && <RenderGallery vi={vi} />}
        </section>
      )}
    </main>
  );
}
