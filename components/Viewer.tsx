import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState, Component, type ReactNode } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
type Props = {
  bytes: ArrayBuffer;
  white: boolean;
  spin: boolean;
  view: { id: number };
  paint: string;
  targets: string[];
  onReady: () => void;
  onFail: () => void;
};
const views = [
  [1, 0.45, 1.5],
  [0, 0.15, 1],
  [1, 0.15, 0],
  [0, 0.15, -1],
  [-1, 0.15, 0],
  [0, 1, 0.001],
  [-1, 0.45, -1.5],
];
function Rig({ view, spin, white }: Props) {
  const { camera, gl, scene, size, invalidate } = useThree();
  const controls = useRef<OrbitControls | null>(null);
  const goal = useRef<T.Vector3 | null>(null);
  useEffect(() => {
    const orb = new OrbitControls(camera, gl.domElement);
    orb.minDistance = 0.1;
    orb.maxDistance = 16;
    orb.enableDamping = true;
    orb.addEventListener("start", () => {
      goal.current = null;
    });
    orb.addEventListener("change", () => invalidate());
    controls.current = orb;
    const room = new RoomEnvironment(),
      pm = new T.PMREMGenerator(gl),
      map = pm.fromScene(room);
    scene.environment = map.texture;
    room.dispose();
    pm.dispose();
    return () => {
      orb.dispose();
      scene.environment = null;
      map.dispose();
    };
  }, [camera, gl, scene, invalidate]);
  useEffect(() => {
    scene.background = new T.Color(white ? "#f0f1f3" : "#121418");
    scene.environmentIntensity = white ? 1.25 : 0.8;
    invalidate();
  }, [white, scene, invalidate]);
  useEffect(() => {
    goal.current = new T.Vector3(...views[view.id]).setLength(
      3.8 * Math.max(1, size.height / size.width),
    );
    invalidate();
  }, [view, size, invalidate]);
  useFrame((_, dt) => {
    const orb = controls.current;
    if (!orb) return;
    const g = goal.current;
    if (g) {
      const k = 1 - Math.exp(-7 * dt);
      camera.position.lerp(g, k);
      orb.target.multiplyScalar(1 - k);
      if (
        camera.position.distanceTo(g) < 0.002 &&
        orb.target.length() < 0.002
      ) {
        goal.current = null;
        camera.position.copy(g);
        orb.target.set(0, 0);
      }
      invalidate();
    }
    orb.autoRotate = spin && !g;
    orb.update(dt);
    if (spin) invalidate();
  });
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
        group.scale.setScalar(1 / radius);
        group.position
          .copy(bounds.getCenter(new T.Vector3()))
          .multiplyScalar(-1 / radius);
        set(group);
      })
      .catch(() => {
        if (alive) callbacks.current.onFail();
      });
    return () => {
      alive = false;
      if (current) release(current);
    };
  }, [p.bytes]);
  useEffect(() => {
    if (!p.paint) return;
    model?.traverse((o) => {
      if (o instanceof T.Mesh)
        for (const m of [o.material].flat())
          if (p.targets.includes(m.name) && m.color) m.color.set(p.paint);
    });
  }, [model, p.paint, p.targets]);
  if (!model) return null;
  return (
    <Boundary fail={p.onFail}>
      <Canvas
        frameloop={p.spin ? "always" : "demand"}
        dpr={[1, 1.6]}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        camera={{ fov: 36, position: [0, 1, 5], near: 0.01, far: 80 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            () => callbacks.current.onFail(),
            { once: true },
          );
          callbacks.current.onReady();
        }}
      >
        <Rig {...p} />
        <directionalLight position={[3, 6, 3]} intensity={p.white ? 2 : 1.4} />
        <primitive object={model} />
      </Canvas>
    </Boundary>
  );
}
