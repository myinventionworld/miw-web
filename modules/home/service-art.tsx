import { useLayoutEffect, useMemo, useRef } from "react";
import { useIdle } from "@/shared/lib/use-idle";

import styles from "./service-routes.module.css";

type Shape = "knot" | "globe";
type Point = [x: number, y: number, z: number, weight: number];

const TAU = 2 * Math.PI;
const COLORS = [
  "#16233e", "#213563", "#294782", "#3c5a9e", "#567ac3",
  "#779de8", "#98bcff", "#b2d1ff", "#ddebff", "#ffffff",
];

function knot() {
  const points: Point[] = [];
  for (let i = 0; i < 176; i++) {
    const t = TAU * i / 176;
    const x = Math.sin(t) + 2 * Math.sin(2 * t);
    const y = Math.cos(t) - 2 * Math.cos(2 * t);
    const z = -Math.sin(3 * t);
    const dx = Math.cos(t) + 4 * Math.cos(2 * t);
    const dy = -Math.sin(t) + 4 * Math.sin(2 * t);
    const dz = -3 * Math.cos(3 * t);
    const length = Math.hypot(dx, dy, dz);
    const planar = Math.hypot(dx, dy);
    for (let j = 0; j < 32; j++) {
      const angle = TAU * j / 32;
      const u = 0.7 * Math.cos(angle) / planar;
      const v = 0.7 * Math.sin(angle) / length;
      points.push([
        x - dy * u - dz * dx / planar * v,
        y + dx * u - dz * dy / planar * v,
        z + planar * v,
        1,
      ]);
    }
  }
  return points;
}

function globe() {
  const points: Point[] = [];
  for (let i = 0; i < 110; i++) {
    const longitude = TAU * i / 110;
    for (let j = 0; j < 52; j++) {
      const phi = Math.PI * (j + 0.5) / 52;
      const wave = Math.sin(6 * phi + 3 * longitude) * Math.sin(phi) ** 2;
      const radius = 2.55 + 0.31 * wave + 0.13 * Math.cos(14 * phi);
      const ring = Math.sin(phi) * radius;
      points.push([
        ring * Math.cos(longitude),
        radius * Math.cos(phi),
        ring * Math.sin(longitude),
        j % 4 === 0 ? 1.14 : 0.86,
      ]);
    }
  }
  return points;
}

function paint(
  ctx: CanvasRenderingContext2D,
  shape: Shape,
  points: Point[],
  angle: number,
  hover: number,
) {
  const size = ctx.canvas.width;
  const round = shape === "globe";
  const scale = size * (round ? 0.145 : 0.119) * (1 + hover * 0.055);
  const tilt = (round ? -0.43 : 0.25) + Math.sin(angle) * 0.25;
  const spin = angle + (round ? 0.2 : 0.32);
  const roll = round ? -0.42 : -0.25;
  const sx = Math.sin(tilt), cx = Math.cos(tilt);
  const sy = Math.sin(spin), cy = Math.cos(spin);
  const sz = Math.sin(roll), cz = Math.cos(roll);
  const layers = COLORS.map(() => new Path2D());

  for (const [x, y, z, weight] of points) {
    const side = x * cy + z * sy;
    const back = z * cy - x * sy;
    const up = y * cx - back * sx;
    const depth = y * sx + back * cx;
    const px = size * 0.5 + (side * cz - up * sz) * scale;
    const py = size * (round ? 0.5 : 0.48) + (side * sz + up * cz) * scale;
    const light = Math.max(0, Math.min(1, (depth - 0.32 * (up + side) + 3.6) / 7));
    const radius = size * (0.0023 + light * 0.0064) * weight;
    const layer = layers[Math.min(layers.length - 1, Math.floor(light * layers.length))];
    layer.moveTo(px + radius, py);
    layer.arc(px, py, radius, 0, TAU);
  }

  ctx.clearRect(0, 0, size, size);
  layers.forEach((layer, i) => {
    ctx.fillStyle = COLORS[i];
    ctx.fill(layer);
  });
}

export function ServiceArt({ shape }: { shape: Shape }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const idle = useIdle(canvas);
  const points = useMemo(() => shape === "knot" ? knot() : globe(), [shape]);
  const motion = useRef({ angle: 0, hover: 0 });

  useLayoutEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    const button = el?.closest("button");
    if (idle || !el || !ctx || !button) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = motion.current;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      const elapsed = now - last;
      if (elapsed >= 32) {
        const dt = Math.min(0.05, elapsed / 1000);
        const target = button.matches(":hover, :focus-visible") ? 1 : 0;
        state.hover += (target - state.hover) * (1 - Math.exp(-3.5 * dt));
        state.angle += dt * (0.18 + state.hover * 0.92);
        paint(ctx, shape, points, state.angle, state.hover);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      cancelAnimationFrame(frame);
      const size = Math.round(el.clientWidth * Math.min(window.devicePixelRatio, 2.5));
      if (!size) return;
      el.width = el.height = size;
      paint(ctx, shape, points, state.angle, state.hover);
      if (!reduced.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    reduced.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", resize);
    };
  }, [idle, points, shape]);

  return <canvas ref={canvas} aria-hidden className={styles.art} />;
}
