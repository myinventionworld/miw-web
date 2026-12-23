"use client";

import { motion, type MotionValue, useReducedMotion, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";

import { cn } from "@/shared/lib/cn";
import { dialOffset, useDial } from "@/shared/lib/use-dial";
import { initials } from "./team";
import s from "./team-horizon.module.css";
import type { TeamMember } from "./team-orbit";

const STEP_DEG = 14;

function Face({
  person,
  i,
  count,
  pos,
  selected,
  onSelect,
}: {
  person: TeamMember;
  i: number;
  count: number;
  pos: MotionValue<number>;
  selected: boolean;
  onSelect: () => void;
}) {
  const transform = useTransform(pos, (p) => {
    const off = dialOffset(i, p, count);
    const far = Math.abs(off);
    const scale = 1 - 0.42 * Math.min(far, 1) - 0.06 * Math.max(0, Math.min(far, 3) - 1);
    return `rotate(${off * STEP_DEG}deg) translateY(calc(var(--radius) * -1 - 6px)) rotate(${off * STEP_DEG * -0.45}deg) scale(${scale})`;
  });
  const opacity = useTransform(pos, (p) => 1 - Math.max(0, Math.min(1, (Math.abs(dialOffset(i, p, count)) - 3) * 2.4)));
  const filter = useTransform(pos, (p) => `grayscale(${Math.min(1, Math.abs(dialOffset(i, p, count)))})`);

  return (
    <motion.button
      type="button"
      data-dial-item
      data-face={person.id}
      aria-label={`${person.name}, ${person.role}`}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(s.face, "overflow-hidden rounded-full bg-line text-white")}
      style={{ transform, opacity, filter }}
    >
      {person.photo ? (
        <Image src={person.photo} alt="" width={480} height={480} draggable={false} className="size-full object-cover" />
      ) : (
        <span
          aria-hidden
          data-initials={initials(person.name)}
          className="text-[4rem] font-semibold tracking-[-0.03em] before:content-[attr(data-initials)]"
        />
      )}
    </motion.button>
  );
}

/** The team standing on a horizon that turns like a dial: drag it, press a face, or use the arrow keys. */
export function TeamHorizon({
  people,
  title,
  lede,
  hint,
}: {
  people: TeamMember[];
  title: string;
  lede: string;
  hint: string;
}) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const dial = useDial(people.length, () => Math.max(110, window.innerWidth * 0.17));
  const { select } = dial;
  const person = people[dial.index];

  useEffect(() => {
    const show = (id: string | undefined) => {
      const i = people.findIndex((p) => p.id === id);
      if (i < 0) return;
      select(i);
      section.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    };
    const onHash = () => show(window.location.hash.match(/^#team-(.+)/)?.[1]);
    const onShow = (e: Event) => show((e as CustomEvent<string>).detail);
    onHash();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("team:show", onShow);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("team:show", onShow);
    };
  }, [people, select, reduce]);

  return (
    <section
      ref={section}
      id="team"
      aria-labelledby="team-title"
      className={cn(s.sky, "relative scroll-mt-14 overflow-clip bg-void pt-20 md:pt-24")}
    >
      <div className="relative z-10 px-4 text-center sm:px-6">
        <h2
          id="team-title"
          className="text-[clamp(2rem,4.6vw,3.4rem)] leading-[1.04] font-bold tracking-[-0.045em] text-white"
        >
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[1.1875rem] leading-relaxed text-zinc">{lede}</p>
      </div>

      <div {...dial.bind} role="group" aria-label={title} data-dial="team" className={cn(s.dial, "relative mt-10 h-(--size) md:mt-12")}>
        <div aria-hidden className={s.planet} />
        <div className={s.origin}>
          {people.map((p, i) => (
            <Face
              key={p.id}
              person={p}
              i={i}
              count={people.length}
              pos={dial.pos}
              selected={i === dial.index}
              onSelect={() => select(i)}
            />
          ))}
        </div>
      </div>

      <div aria-live="polite" aria-atomic className="pointer-events-none relative z-10 min-h-[max(17rem,21vw)] px-4 pt-10 pb-20 text-center md:pt-12">
        <div key={person.id} className={s.name}>
          <p className="text-[clamp(2.1rem,6vw,5rem)] leading-none font-bold tracking-[-0.05em] text-balance text-white">{person.name}</p>
          <p className="mt-4 text-copy-lg text-zinc">{person.role}</p>
        </div>
        <p className="mt-8 text-meta text-zinc">{hint}</p>
      </div>
    </section>
  );
}
