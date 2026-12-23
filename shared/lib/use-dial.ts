"use client";

import { type MotionValue, useMotionValue, useReducedMotion } from "motion/react";
import { type DragEvent, type KeyboardEvent, type MouseEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from "react";

const AIM_RATE = 8;
const SPRING_RATE = 7;
/** A late frame turns the dial by no more than this, so a busy page never makes it leap. */
const MAX_STEP_S = 1 / 40;
const DRAG_PX = 6;

/** Signed distance from `pos` to item `i` on a ring of `count` items, the short way round. */
export function dialOffset(i: number, pos: number, count: number) {
  const half = count / 2;
  return ((((i - pos + half) % count) + count) % count) - half;
}

export interface Dial {
  pos: MotionValue<number>;
  index: number;
  select: (i: number) => void;
  bind: {
    onPointerDown: (e: PointerEvent) => void;
    onPointerMove: (e: PointerEvent) => void;
    onPointerUp: (e: PointerEvent) => void;
    onPointerCancel: (e: PointerEvent) => void;
    onDragStart: (e: DragEvent) => void;
    onClickCapture: (e: MouseEvent) => void;
    onKeyDown: (e: KeyboardEvent) => void;
  };
}

/** `stepPx` is how far the pointer travels to turn the dial by one item. */
export function useDial(count: number, stepPx: () => number): Dial {
  const reduce = useReducedMotion();
  const pos = useMotionValue(0);
  const [index, setIndex] = useState(0);
  const drag = useRef<{ x: number; from: number; id: number; moved: boolean; lastX: number; lastT: number; v: number } | null>(null);
  const suppressClick = useRef(false);

  const motion = useRef({ frame: 0, aim: 0, target: 0, v: 0 });

  const stop = useCallback(() => {
    cancelAnimationFrame(motion.current.frame);
    motion.current.frame = 0;
    motion.current.v = 0;
  }, []);
  useEffect(() => stop, [stop]);

  const turnTo = useCallback(
    (target: number, velocity = 0) => {
      const m = motion.current;
      m.target = target;
      if (m.frame) return;
      m.aim = pos.get();
      m.v = velocity;
      let last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(MAX_STEP_S, Math.max(0, (now - last) / 1000));
        last = now;
        m.aim += (m.target - m.aim) * (1 - Math.exp(-AIM_RATE * dt));
        m.v += (SPRING_RATE * SPRING_RATE * (m.aim - pos.get()) - 2 * SPRING_RATE * m.v) * dt;
        const next = pos.get() + m.v * dt;
        if (Math.abs(m.target - next) < 0.0002 && Math.abs(m.v) < 0.002) {
          m.frame = 0;
          m.v = 0;
          pos.set(m.target);
          return;
        }
        pos.set(next);
        m.frame = requestAnimationFrame(tick);
      };
      m.frame = requestAnimationFrame(tick);
    },
    [pos],
  );

  const settle = useCallback(
    (target: number, velocity?: number) => {
      setIndex(((target % count) + count) % count);
      if (reduce) pos.set(target);
      else turnTo(target, velocity);
    },
    [count, pos, reduce, turnTo],
  );

  const select = useCallback(
    (i: number) => settle(Math.round(pos.get() + dialOffset(i, pos.get(), count))),
    [count, pos, settle],
  );

  return {
    pos,
    index,
    select,
    bind: {
      onPointerDown(e) {
        suppressClick.current = false;
        if (e.button !== 0) return;
        drag.current = { x: e.clientX, from: 0, id: e.pointerId, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
      },
      onPointerMove(e) {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        if (!d.moved) {
          if (Math.abs(e.clientX - d.x) < DRAG_PX) return;
          d.moved = true;
          stop();
          d.x = e.clientX;
          d.from = pos.get();
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const dt = e.timeStamp - d.lastT;
        if (dt > 0) d.v = (e.clientX - d.lastX) / dt;
        d.lastX = e.clientX;
        d.lastT = e.timeStamp;
        pos.set(d.from - (e.clientX - d.x) / stepPx());
      },
      onPointerUp(e) {
        const d = drag.current;
        drag.current = null;
        if (!d?.moved) return;
        suppressClick.current = true;
        const speed = e.timeStamp - d.lastT < 80 ? -d.v / stepPx() : 0;
        const flick = Math.max(-0.6, Math.min(0.6, speed * 140));
        settle(Math.round(pos.get() + flick), Math.max(-3, Math.min(3, speed * 1000)));
      },
      onPointerCancel() {
        const moved = drag.current?.moved;
        drag.current = null;
        if (moved) settle(Math.round(pos.get()));
      },
      onDragStart(e) {
        e.preventDefault();
      },
      onClickCapture(e) {
        if (!suppressClick.current) return;
        suppressClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      },
      onKeyDown(e) {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = (index + step + count) % count;
        select(next);
        const items = e.currentTarget.querySelectorAll<HTMLElement>("[data-dial-item]");
        items[next]?.focus({ preventScroll: true });
      },
    },
  };
}
