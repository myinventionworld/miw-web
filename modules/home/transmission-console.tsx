"use client";

import { useState } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";

import { PostcardForm } from "@/modules/contact";
import { useBannerAside } from "@/modules/cookies";
import { SiteFooter } from "@/modules/layout";
import { TEAM, facePhoto } from "@/modules/team";
import { firePulse, flight } from "./flight";
import { Stage } from "./stage";

/**
 * Scroll band the console occupies — the end of the runway, held open. The
 * fade-in has to start inside the dock magnet's capture radius around
 * `CONSOLE_ANCHOR`, or the scroll is free to stop where the form is half-present.
 */
const WINDOW = [0.925, 0.962, 0.998, 1] as const;

const FACES = TEAM.flatMap((p) => (p.photo ? facePhoto(p.photo) : []));

const prague = () => flight.prague;

export function TransmissionConsole({ progress }: { progress: MotionValue<number> }) {
  const [open, setOpen] = useState(() => progress.get() > WINDOW[0]);
  useMotionValueEvent(progress, "change", (p) => setOpen(p > WINDOW[0]));
  useBannerAside(open);

  return (
    <Stage progress={progress} window={WINDOW} lift={60} exit={false}>
      <div className="flex h-full flex-col px-5 pt-[72px] md:px-10">
        {/* The card scrolls itself on a short window, so Send stays reachable.
            No `data-lenis-prevent`: it would trap the wheel over the card;
            `allowNestedScroll` in `experience.tsx` hands it back at the end. */}
        <div className="flex min-h-0 flex-1 items-center justify-center pt-3 pb-[11vh] deck-short:py-1">
          <PostcardForm aim={prague} onLanded={firePulse} faces={FACES} className="pointer-events-auto" />
        </div>
        <SiteFooter
          role="contentinfo"
          className="pointer-events-auto mx-auto w-full max-w-5xl shrink-0"
          frame="text-lift py-3 deck-short:py-2"
        />
      </div>
    </Stage>
  );
}
