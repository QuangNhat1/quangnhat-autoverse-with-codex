import { useThree, useFrame } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Focus, Point } from "../data/car";

import { views } from "../data/views";
type Props = {
  view: { id: number };
  hero: boolean;
  spin: boolean;
  known: boolean;
  softwareGPU: boolean;
  points: Focus[];
  markers: RefObject<HTMLDivElement | null>;
  showPoints: boolean;
  config: boolean;
};
type Destination = { angle: T.Spherical; target: T.Vector3 };
export function Rig({
  view,
  hero,
  spin,
  known,
  softwareGPU,
  points,
  markers,
  showPoints,
  config,
}: Props) {
  const { camera, gl, size, invalidate } = useThree();
  const control = useRef<OrbitControls | null>(null);
  const dest = useRef<Destination | null>(null);
  const first = useRef(true);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.minDistance = 0.28;
    c.maxDistance = 32;
    c.enableDamping = !softwareGPU;
    c.dampingFactor = 0.11;
    c.maxPolarAngle = known ? Math.PI * 0.497 : Math.PI;
    c.addEventListener("start", () => {
      dest.current = null;
    });
    c.addEventListener("change", () => invalidate());
    control.current = c;
    return () => {
      c.dispose();
      control.current = null;
    };
  }, [camera, gl, invalidate, known, softwareGPU]);
  useEffect(() => {
    if (!(camera instanceof T.PerspectiveCamera) || !size.width || !size.height)
      return;
    const aspect = size.width / size.height;
    const preset = views[view.id] || views[0];
    const focus = known ? points[view.id - views.length] : undefined;
    const dir = focus?.direction || preset.dir;
    const target = new T.Vector3(
      ...(focus?.point || ([0, known ? 0.51 : 0, 0] as Point)),
    );
    const aperture = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    const wide = size.width > 900;
    const fraction = hero
      ? wide
        ? 0.63
        : 0.96
      : config && wide
        ? 1 - 295 / size.width
        : 1;
    const span = focus ? 1.28 : !known ? 6 : hero ? 4.75 : preset.width;
    const height = focus
      ? 1.05
      : !known
        ? 5.6
        : view.id === 5
          ? 2.85
          : hero
            ? 2.42
            : 2.92;
    const distance =
      Math.max(height, span / (aspect * fraction)) / (2 * aperture);
    camera.setViewOffset(
      size.width,
      size.height,
      ((fraction - 1) * size.width) / 2,
      (hero ? 0 : 0.042) * size.height,
      size.width,
      size.height,
    );
    const angle = new T.Spherical().setFromVector3(
      new T.Vector3(...dir).setLength(distance),
    );
    const immediate =
      softwareGPU ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first.current || immediate) {
      const a = angle.clone();
      if (first.current && !immediate) {
        a.theta -= 0.27;
        a.phi -= 0.12;
        a.radius *= 1.12;
      }
      camera.position.setFromSpherical(a).add(target);
      control.current?.target.copy(target);
      first.current = false;
    }
    dest.current = immediate ? null : { angle, target };
    invalidate();
  }, [
    view,
    hero,
    size,
    config,
    camera,
    known,
    points,
    invalidate,
    softwareGPU,
  ]);
  useFrame((_, dt) => {
    const c = control.current;
    if (!c) return;
    const goal = dest.current;
    if (goal) {
      const a = new T.Spherical().setFromVector3(
        camera.position.clone().sub(c.target),
      );
      const d = goal.angle.theta - a.theta;
      const dx = Math.atan2(Math.sin(d), Math.cos(d));
      const k = 1 - Math.exp(-6 * Math.min(dt, 0.25));
      a.theta += dx * k;
      a.phi += k * (goal.angle.phi - a.phi);
      a.radius += k * (goal.angle.radius - a.radius);
      c.target.lerp(goal.target, k);
      if (
        Math.abs(dx) +
          Math.abs(a.radius - goal.angle.radius) +
          Math.abs(a.phi - goal.angle.phi) +
          c.target.distanceTo(goal.target) <
        0.002
      ) {
        dest.current = null;
        c.target.copy(goal.target);
        a.copy(goal.angle);
      }
      camera.position.setFromSpherical(a).add(c.target);
      invalidate();
    }
    c.autoRotate = spin && !goal;
    c.update(Math.min(0.15, dt));
    if (spin) invalidate();
    if (showPoints && markers.current) {
      camera.updateMatrixWorld();
      points.forEach((item, i) => {
        const el = markers.current?.children[i] as HTMLElement | undefined;
        if (!el) return;
        const pos = new T.Vector3(...item.point);
        const facing = camera.position
          .clone()
          .sub(pos)
          .normalize()
          .dot(new T.Vector3(...item.direction).normalize());
        pos.project(camera);
        el.hidden =
          facing < 0.36 ||
          Math.abs(pos.z) > 1 ||
          Math.abs(pos.x) > 0.96 ||
          Math.abs(pos.y) > 0.94;
        el.style.left = (pos.x + 1) * 50 + "%";
        el.style.top = (1 - pos.y) * 50 + "%";
      });
    }
  });
  useEffect(() => invalidate(), [showPoints, spin, invalidate]);
  return null;
}
