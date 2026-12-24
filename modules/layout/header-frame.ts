import type { NavId } from "./nav";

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
  idle: "text-zinc hover:text-white",
  current: "text-white",
  glide:
    "pointer-events-none absolute inset-y-3 left-0 rounded-md bg-glide opacity-0 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
  divider: "mx-1 hidden h-4 w-px self-center bg-white/12 sm:block",
  control:
    "flex size-8 shrink-0 items-center justify-center self-center rounded-md border border-white/12 text-zinc transition-colors hover:border-white/30 hover:text-white",
  cta: "btn btn-sm ml-1 self-center sm:ml-2",
} as const;

/** Which menu item a stop on the home page belongs to. */
export function navForSection(section: string | null): NavId | undefined {
  if (section === "backend" || section === "commerce") return "services";
  if (section === "labs") return "work";
  if (section === "team") return "about";
  return undefined;
}
