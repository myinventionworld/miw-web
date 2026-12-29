import type { Viewport } from "next";

import { Experience } from "@/modules/home";

export const viewport: Viewport = {
  themeColor: "#05070f",
  colorScheme: "dark",
};

export default function Home() {
  return <Experience />;
}
