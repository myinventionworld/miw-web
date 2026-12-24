import type { ReactNode } from "react";

import s from "./fold.module.css";

/** A section for the reader who wants the details, closed until asked. */
export function Fold({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <details className={s.fold}>
      <summary className={s.head}>
        <h2 className="text-heading-lg leading-tight font-bold tracking-[-0.03em] text-white">{title}</h2>
        <span aria-hidden className="ml-auto text-copy text-zinc tabular-nums">
          {count}
        </span>
        <span aria-hidden className={s.mark} />
      </summary>
      <div className="pt-2 pb-12">{children}</div>
    </details>
  );
}
