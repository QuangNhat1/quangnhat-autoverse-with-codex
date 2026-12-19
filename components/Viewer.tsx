import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, Component, type ReactNode } from "react";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Studio } from "./Studio";
import { Rig } from "./Rig";
import type { Vehicle, Settings, Light } from "../data/car";
type Props = {
  bytes: ArrayBuffer;
  white: boolean;
  lighting: Light;
  spin: boolean;
  hero: boolean;
  config: boolean;
  view: { id: number };
  settings: Settings;
  vehicle: Vehicle;
  known: boolean;
  softwareGPU: boolean;
  showPoints: boolean;
  markers: React.RefObject<HTMLDivElement | null>;
  onFail: () => void;
  onReady: () => void;
};
function Finishes({ model, p }: { model: T.Group; p: Props }) {
  const { invalidate } = useThree();
  const { vehicle, settings, known } = p;
  useEffect(() => {
    if (!known) return;
    const ids = vehicle.materials;
    for (const name of vehicle.wheelPivots) {
      const pivot = model.getObjectByName(name);
      if (pivot) pivot.rotation.x = T.MathUtils.degToRad(settings.wheelAngle);
    }
    model.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      for (const mat of [o.material].flat()) {
        if (ids.paint.includes(mat.name)) {
          mat.color.set(settings.paint);
          const original = settings.finish === "source";
          const matte = settings.finish === "matte";
          mat.roughness = original ? 0.085536 : matte ? 0.62 : 0.26;
          mat.clearcoat = original ? 0.25 : matte ? 0.04 : 1;
          mat.clearcoatRoughness = original ? 0.036 : 0.12;
          mat.metalness = original
            ? 0
            : settings.finish === "metal"
              ? 0.86
              : 0.48;
        } else if (mat.name === ids.rims) mat.color.set(settings.rims);
        else if (mat.name === ids.calipers) mat.color.set(settings.calipers);
        else if (mat.name === ids.headlights)
          mat.emissive
            .set(settings.headlights ? 0xddeeff : 0)
            .multiplyScalar(4);
        else if (mat.name === ids.tails)
          mat.emissive.set(settings.tails ? 0xff0000 : 0).multiplyScalar(0.85);
      }
    });
    invalidate();
  }, [model, settings, known, vehicle, invalidate]);
  useEffect(() => {
    if (!known) return;
    const signals = new Set<T.MeshStandardMaterial>();
    model.traverse((o) => {
      if (o instanceof T.Mesh)
        for (const m of [o.material].flat())
          if (m.name === vehicle.materials.signals) signals.add(m);
    });
    let lit = settings.signals;
    function pulse() {
      for (const m of signals)
        m.emissive.set(lit ? 0xff7200 : 0).multiplyScalar(3);
      lit = !lit;
      invalidate();
    }
    pulse();
    if (!settings.signals || !signals.size) return;
    const timer = window.setInterval(pulse, 450);
    return () => window.clearInterval(timer);
  }, [known, model, vehicle, settings.signals, invalidate]);
  return null;
}
function release(root: T.Group) {
  const textures = new Set<T.Texture>();
  root.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
      o.geometry.dispose();
      for (const m of [o.material].flat()) {
        for (const x of Object.values(m))
          if (x instanceof T.Texture) textures.add(x);
        m.dispose();
      }
    }
  });
  textures.forEach((x) => {
    x.dispose();
    if (x.image instanceof ImageBitmap) x.image.close();
  });
}
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
export default function Viewer(p: Props) {
  const [model, set] = useState<T.Group>();
  const context = useRef<HTMLCanvasElement | null>(null);
  useEffect(
    () => () => {
      context.current = null;
    },
    [],
  );
  const callbacks = useRef(p);
  callbacks.current = p;
  useEffect(() => {
    let alive = true,
      current: T.Group | undefined;
    const manager = new T.LoadingManager();
    manager.setURLModifier((url) => {
      if (!/^(data:|blob:)/.test(url)) throw Error("External resource");
      return url;
    });
    new GLTFLoader(manager)
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(p.bytes, "")
      .then(({ scene }) => {
        if (!alive) {
          release(scene);
          return;
        }
        current = scene;
        const bounds = new T.Box3().setFromObject(scene),
          radius = bounds.getBoundingSphere(new T.Sphere()).radius;
        if (!Number.isFinite(radius) || radius <= 0) throw Error("Bounds");
        const group = new T.Group();
        group.add(scene);
        if (!p.known) {
          group.scale.setScalar(2.25 / radius);
          group.position
            .copy(bounds.getCenter(new T.Vector3()))
            .multiplyScalar(-2.25 / radius);
        }
        set(group);
      })
      .catch(() => {
        if (alive) callbacks.current.onFail();
      });
    return () => {
      alive = false;
      if (current) release(current);
    };
  }, [p.bytes, p.known]);
  if (!model) return null;
  return (
    <Boundary fail={p.onFail}>
      <Canvas
        frameloop={p.spin ? "always" : "demand"}
        dpr={p.softwareGPU ? (p.spin ? 0.65 : 1) : [1, 1.4]}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        camera={{ fov: 30, position: [0, 1, 5], near: 0.01, far: 80 }}
        onCreated={({ gl }) => {
          context.current = gl.domElement;
          gl.domElement.addEventListener(
            "webglcontextlost",
            () => {
              if (context.current === gl.domElement) callbacks.current.onFail();
            },
            { once: true },
          );
          callbacks.current.onReady();
        }}
      >
        <Rig {...p} points={p.vehicle.points} />
        <Finishes model={model} p={p} />
        <Studio
          white={p.white}
          light={p.lighting}
          hero={p.hero}
          contacts={p.known ? p.vehicle.wheelCenters : undefined}
        />
        <primitive object={model} />
      </Canvas>
    </Boundary>
  );
}
