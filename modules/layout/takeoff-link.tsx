"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { markTakeoff, TAKEOFF } from "@/shared/lib/landing";

/** A link from a light page back into the flight. */
export function TakeoffLink({
  href,
  onClick,
  transitionTypes: _types,
  ...rest
}: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      href={href}
      transitionTypes={[TAKEOFF]}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return;
        }
        markTakeoff();
      }}
      {...rest}
    />
  );
}
