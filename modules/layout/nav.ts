export const NAV = [
  { id: "services", href: "/#backend", label: "services" },
  { id: "work", href: "/work", label: "work" },
  { id: "about", href: "/about", label: "aboutUs" },
] as const;

/** What fits next to the button on a narrow screen: the pages. */
export const NAV_SHORT = NAV.slice(1);

export type NavId = (typeof NAV)[number]["id"];

export type NavLabel = (typeof NAV)[number]["label"];

export const START_HREF = "/#transmission";
