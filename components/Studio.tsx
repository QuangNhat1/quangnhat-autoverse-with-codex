import * as T from "three";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EXRLoader } from "three/addons/loaders/EXRLoader.js";
import { embedded } from "./assets";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { lighting, type Light, type Point } from "../data/car";

function surface(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return canvas.getContext("2d")!;
}
function backdrop(white: boolean, hero: boolean) {
  const ctx = surface(1024);
  const x = hero ? 680 : 512;
  const g = ctx.createRadialGradient(x, 558, 30, x, 558, 720);
  const colors = white
    ? ["#ffffff", "#e3e6eb", "#d0d2d6"]
    : ["#53575e", "#24272d", "#08090b"];
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.48, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  const shade = ctx.createLinearGradient(0, 0, 0, 1024);
  shade.addColorStop(0, "#08090b85");
  shade.addColorStop(0.46, "#08090b00");
  shade.addColorStop(0.62, "#08090b18");
  shade.addColorStop(1, "#08090bda");
  if (!white) {
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1024, 1024);
  }
  const bg = new T.CanvasTexture(ctx.canvas);
  bg.colorSpace = T.SRGBColorSpace;
  return bg;
}

// Soft contact approximation in vehicle space. Individual contact patches use
// the wheel coordinates of the verified export only.
function shadow(points: Point[]) {
  const ctx = surface(768);
  ctx.translate(384, 384);
  ctx.scale(128, 128);
  function patch(x: number, z: number, w: number, h: number, a: number) {
    ctx.save();
    ctx.translate(x, z);
    ctx.scale(w, h);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(0,0,0," + a + ")");
    g.addColorStop(0.55, "rgba(0,0,0," + a * 0.76 + ")");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  patch(0, 0, 1.68, 2.86, 0.63);
  for (const z of [-1.12, 0, 1.08]) patch(0, z, 1.15, 1.21, 0.96);
  for (const [x, , z] of points) {
    patch(x, z, 0.46, 0.66, 0.88);
    patch(x, z, 0.25, 0.23, 1);
  }
  return new T.CanvasTexture(ctx.canvas);
}
export function Studio({
  white,
  light,
  hero,
  contacts,
}: {
  white: boolean;
  light: Light;
  hero: boolean;
  contacts?: Point[];
}) {
  const { gl, scene, invalidate } = useThree();
  const ao = useMemo(() => contacts && shadow(contacts), [contacts]);
  useEffect(() => () => ao?.dispose(), [ao]);
  useEffect(() => {
    const pm = new T.PMREMGenerator(gl);
    let active = true,
      target: T.WebGLRenderTarget | undefined;
    const url = lighting[light].url,
      data = embedded(url);
    const src = data ? URL.createObjectURL(new Blob([data])) : url;
    const loader = light === "studio" ? new EXRLoader() : new HDRLoader();
    loader.load(
      src,
      (tex) => {
        if (active) {
          target = pm.fromEquirectangular(tex);
          scene.environment = target.texture;
          invalidate();
        }
        tex.dispose();
      },
      undefined,
      () => {
        if (!active) return;
        const room = new RoomEnvironment();
        target = pm.fromScene(room);
        room.dispose();
        scene.environment = target.texture;
        invalidate();
      },
    );
    return () => {
      active = false;
      if (data) URL.revokeObjectURL(src);
      scene.environment = null;

      target?.dispose();
      pm.dispose();
    };
  }, [scene, gl, invalidate, light]);
  useEffect(() => {
    const bg = backdrop(white, hero);
    scene.background = bg;
    scene.environmentIntensity = lighting[light].intensity * (white ? 1.35 : 1);
    scene.environmentRotation.y = lighting[light].rotation + (white ? 0.95 : 0);
    gl.toneMappingExposure = white ? 1.22 : 1;
    invalidate();
    return () => {
      scene.background = null;
      bg.dispose();
    };
  }, [white, scene, gl, hero, invalidate, light]);
  return (
    <>
      <directionalLight position={[3, 6, 4]} intensity={white ? 1.5 : 1.1} />
      <directionalLight
        position={[-4, 2, -3]}
        color="#e0ebff"
        intensity={white ? 1 : 2}
      />
      {ao && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position-y={-0.002}>
          <planeGeometry args={[6, 6]} />
          <meshBasicMaterial
            transparent
            map={ao}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
    </>
  );
}
