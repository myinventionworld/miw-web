"use client";

import { type ReactNode, useCallback, useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/shared/lib/cn";
import { HEADER } from "./header-frame";

function idOf(target: EventTarget | null, root: HTMLElement | null) {
  const item = target instanceof Element ? target.closest<HTMLElement>("[data-glide]") : null;
  return item && root?.contains(item) ? (item.dataset.glide ?? null) : null;
}

export function Glide({
  current,
  className,
  children,
}: {
  current?: string;
  className?: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const target = hovered ?? current ?? null;
  const latest = useRef(target);
  latest.current = target;

  const place = useCallback((id: string | null) => {
    const box = root.current;
    const el = pill.current;
    if (!box || !el) return;
    const item = id ? box.querySelector<HTMLElement>(`[data-glide="${id}"]`) : null;
    if (!item) {
      el.style.opacity = "0";
      return;
    }
    const appearing = el.style.opacity !== "1";
    if (appearing) el.style.transitionProperty = "none";
    el.style.width = `${item.offsetWidth}px`;
    el.style.transform = `translateX(${item.offsetLeft}px)`;
    if (appearing) {
      void el.offsetWidth;
      el.style.transitionProperty = "";
    }
    el.style.opacity = "1";
  }, []);

  useLayoutEffect(() => place(target), [place, target]);

  useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    const observer = new ResizeObserver(() => place(latest.current));
    observer.observe(box);
    return () => observer.disconnect();
  }, [place]);

  return (
    <div
      ref={root}
      className={cn("relative", className)}
      onPointerOver={(e) => {
        const id = idOf(e.target, root.current);
        if (id) setHovered(id);
      }}
      onPointerLeave={() => setHovered(null)}
      onFocus={(e) => {
        if (!(e.target instanceof Element) || !e.target.matches(":focus-visible")) return;
        const id = idOf(e.target, root.current);
        if (id) setHovered(id);
      }}
      onBlur={() => setHovered(null)}
    >
      <span ref={pill} aria-hidden className={HEADER.glide} />
      {children}
    </div>
  );
}
