"use client";

import { animate, type MotionValue, useMotionValue, useReducedMotion } from "motion/react";
import { type KeyboardEvent, type MouseEvent, type PointerEvent, useCallback, useRef, useState } from "react";

const SETTLE = { duration: 0.5, ease: [0.2, 0.75, 0.2, 1] } as const;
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

  const settle = useCallback(
    (target: number) => {
      setIndex(((target % count) + count) % count);
      if (reduce) pos.set(target);
      else animate(pos, target, SETTLE);
    },
    [count, pos, reduce],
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
        pos.stop();
        drag.current = { x: e.clientX, from: pos.get(), id: e.pointerId, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
      },
      onPointerMove(e) {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        if (!d.moved) {
          if (Math.abs(dx) < DRAG_PX) return;
          d.moved = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const dt = e.timeStamp - d.lastT;
        if (dt > 0) d.v = (e.clientX - d.lastX) / dt;
        d.lastX = e.clientX;
        d.lastT = e.timeStamp;
        pos.set(d.from - dx / stepPx());
      },
      onPointerUp(e) {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        if (!d.moved) {
          settle(Math.round(pos.get()));
          return;
        }
        suppressClick.current = true;
        const flick = e.timeStamp - d.lastT < 80 ? (-d.v * 140) / stepPx() : 0;
        settle(Math.round(pos.get() + Math.max(-0.6, Math.min(0.6, flick))));
      },
      onPointerCancel() {
        drag.current = null;
        settle(Math.round(pos.get()));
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
