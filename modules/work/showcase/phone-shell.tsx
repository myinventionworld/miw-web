import type { ReactNode, Ref } from "react";

import { cn } from "@/shared/lib/cn";
import s from "./phone-shell.module.css";

/** The one phone body on the site. `className` sizes and places it; its shape follows from its width. */
export function PhoneShell({
  children,
  className,
  ref,
}: {
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div ref={ref} data-phone className={cn(s.shell, className)}>
      <div className={cn("device-shadow", s.body)}>
        <div className={s.screen}>{children}</div>
      </div>
    </div>
  );
}
