"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";

import { clamp01, flight } from "../flight";

const TURN_PER_PX = 0.0021;
const TILT_LIMIT = 0.35;
const HOLD_MS = 70;

export function usePlanetDrag(reach: number) {
  const canvas = useThree((s) => s.gl.domElement);
  const state = useRef({ turn: 0, tilt: 0, speed: 0, held: false });

  useEffect(() => {
    let last: { x: number; y: number; t: number } | null = null;

    const over = (e: PointerEvent) => {
      const s = flight.bodyScreen;
      return (
        e.pointerType !== "touch" &&
        flight.eased < reach &&
        flight.dive === 0 &&
        s?.id === "backend" &&
        Math.hypot(e.clientX - s.x, e.clientY - s.y) < s.r
      );
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0 || !over(e)) return;
      canvas.setPointerCapture(e.pointerId);
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      state.current.held = true;
      state.current.speed = 0;
      canvas.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!last) {
        canvas.style.cursor = over(e) ? "grab" : "";
        return;
      }
      const s = state.current;
      const turn = (e.clientX - last.x) * TURN_PER_PX;
      const tilt = s.tilt + (e.clientY - last.y) * TURN_PER_PX * 0.6;
      s.turn += turn;
      s.tilt = clamp01((tilt + TILT_LIMIT) / (2 * TILT_LIMIT)) * 2 * TILT_LIMIT - TILT_LIMIT;
      s.speed = turn / (Math.max(1, e.timeStamp - last.t) / 1000);
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    };
    const end = (e: PointerEvent) => {
      if (!last) return;
      if (e.timeStamp - last.t > HOLD_MS || flight.reducedMotion) state.current.speed = 0;
      last = null;
      state.current.held = false;
      canvas.style.cursor = "";
    };

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", end);
      canvas.removeEventListener("pointercancel", end);
      canvas.style.cursor = "";
    };
  }, [canvas, reach]);

  return (delta: number) => {
    const s = state.current;
    if (!s.held) {
      s.turn += s.speed * delta;
      s.speed *= Math.exp(-delta * 1.9);
      s.tilt *= Math.exp(-delta * 0.5);
    }
    return s;
  };
}
