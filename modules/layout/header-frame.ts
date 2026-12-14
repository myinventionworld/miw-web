import type { NavId } from "./nav";

const UNDERLINE =
  "after:pointer-events-none after:absolute after:z-10 after:inset-x-2 after:-bottom-px after:h-px after:bg-white after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] lg:after:inset-x-3";

/**
 * The dark header on the 3D home and the light one everywhere else are built
 * from these classes, so landing on a light page only changes colours: the
 * row, the items and the button stay where they were.
 */
export const HEADER = {
  bar: "border-b border-white/[0.08] bg-void/80 backdrop-blur-md",
  row: "flex h-14 items-stretch gap-1 px-4 sm:gap-2 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:px-8",
  logo: "mr-auto flex items-center lg:mr-0 lg:justify-self-start",
  nav: "hidden items-stretch lg:flex",
  end: "flex items-stretch gap-1 sm:gap-2 lg:justify-self-end",
  item: "relative flex items-center px-2 text-small font-medium whitespace-nowrap transition-colors lg:px-3",
  idle: `text-zinc hover:text-white ${UNDERLINE} after:scale-x-0 hover:after:scale-x-100`,
  current: `text-white ${UNDERLINE}`,
  divider: "mx-1 hidden h-4 w-px self-center bg-white/12 sm:block",
  control:
    "flex size-8 shrink-0 items-center justify-center self-center rounded-md border border-white/12 text-zinc transition-colors hover:border-white/30 hover:text-white",
  cta: "btn btn-sm btn-primary ml-1 self-center sm:ml-2",
} as const;

export function navForSection(section: string | null): NavId | undefined {
  if (section === "transmission") return "contact";
  if (section === "backend" || section === "commerce") return "services";
  if (section === "labs") return "products";
  if (section === "team") return "team";
  return undefined;
}
