/**
 * The projects MIW's people have actually built, each with a public address or
 * public source. Single source of truth for the product frames on the flight
 * deck, the `/work` index and every case study.
 *
 * Two rules hold this file together, and both exist because the deck is easy to
 * lie on:
 *
 * A number carries its provenance. `basis: "observed"` means it is true of the
 * build you can open from here; `basis: "target"` means it is the budget the
 * system is designed and tested against. Nothing in between, and nothing framed
 * as a result belonging to someone else's business.
 *
 * A link says what it actually opens. `liveUrl` is a deployment a stranger can
 * load. A university project is labelled as one — one mislabelled link or
 * badge costs more trust than the whole page buys.
 *
 * What is left here is what a translator must not be able to change: addresses,
 * stack names, statuses, metric figures and the grid a diagram is laid out on.
 * The prose lives at `locales/<lang>/projects.json` under each project's `id`,
 * and every interface below names the key its text is read from.
 */

import type { StationId } from "@/shared/station-id";
import type { ProjectStatus } from "./status";

/**
 * Column/row grid slot. The box's text is at
 * `projects:<id>.design.nodes.<nodeId>` — a diagram whose boxes stay in English
 * on a Czech case study is a diagram that stops being part of the argument.
 */
export interface ArchNode {
  id: string;
  kind: "entry" | "service" | "store" | "stream" | "model";
  col: number;
  row: number;
}

/**
 * Edge labels are optional and are looked up at
 * `projects:<id>.design.edges.<from>-<to>`. An edge with no entry there draws
 * as a bare arrow, which is what most of them are.
 */
export interface ArchEdge {
  from: string;
  to: string;
}

/** Which interactive micro-demo the product frame renders. */
export type Variant = "booking" | "reader";

/**
 * Where a figure came from. Rendered next to the figure rather than explained in
 * a footnote nobody reaches. Label and legend are at `projects:basis.<id>`.
 */
export type Basis = "observed" | "target";

/**
 * The figure stays here and the words move: `99.99%` reads the same in every
 * language, and a translated metric is a metric nobody can check against the
 * system. Label and note are at `projects:<id>.metrics.<metricId>`.
 */
export interface Metric {
  id: string;
  value: string;
  basis: Basis;
}

/**
 * What the address-bar badge says. Explicit rather than derived from `status`,
 * because "source available, no public deployment" is a real state and deriving
 * it would have printed `Staging` over a GitHub URL. Text at
 * `projects:environment.<id>`.
 */
export type Environment =
  | "production"
  | "demo"
  | "staging"
  | "internal"
  | "source"
  | "unreleased";

/**
 * Structure only. The prose counterpart of each project lives at
 * `projects:<id>` and holds: `category`, `headline`, `pitch`, `credit`,
 * `metrics.<metricId>.{label,note}`, `problem.{lede,points[]}`,
 * `design.{lede,nodes,edges}`, `solutions[]` of `{choice, why}` and
 * `results.lede`.
 *
 * Note what is absent: the decision log. It is prose end to end — a choice and
 * the alternative it beat — so it lives only in the locale file and is read back
 * as an array. A count here would be one more number to keep in step with four
 * paragraphs for no reader's benefit.
 */
export interface ProjectCase {
  /** Repository identity, kept so a reader can match this to the actual repo. */
  id: string;
  slug: string;
  /** Display name. A proper noun, so it does not travel to the locale files. */
  name: string;
  /** The product's colour on this site: its dot, its moon, its buttons. */
  color: string;
  /** Text on that colour. */
  ink: string;
  /** Monospace short form used on the deck and in diagrams. */
  codename: string;
  station: StationId;
  client?: true;
  status: ProjectStatus;
  environment: Environment;
  /** Only the project docked on a station needs a demo. */
  variant?: Variant;
  /** Shown in the frame's address bar. */
  host: string;
  /** A deployment anyone can open. Omitted when there is not one. */
  liveUrl?: string;
  stack: string[];
  metrics: Metric[];
  design: { nodes: ArchNode[]; edges: ArchEdge[] };
}

export const PROJECTS: ProjectCase[] = [
  {
    id: "omnibus_nss",
    slug: "omnibus",
    name: "Omnibus",
    color: "#f0afcb",
    ink: "#160d33",
    codename: "OMNIBUS",
    station: "backend",
    status: "live",
    environment: "demo",
    variant: "booking",
    host: "omnibus.myinventionworld.com",
    liveUrl: "https://omnibus.myinventionworld.com/",
    stack: ["Java", "Spring Boot", "PostgreSQL", "Kafka", "Redis", "React", "Docker"],
    metrics: [
      { id: "race", value: "50 : 1", basis: "observed" },
      { id: "hold", value: "10:00", basis: "observed" },
      { id: "network", value: "53", basis: "observed" },
      { id: "deploy", value: "Docker Compose", basis: "observed" },
    ],
    design: {
      nodes: [
        { id: "gateway", kind: "entry", col: 0, row: 0 },
        { id: "booking", kind: "service", col: 1, row: 0 },
        { id: "payment", kind: "service", col: 1, row: 1 },
        { id: "redis", kind: "store", col: 2, row: 0 },
        { id: "pg", kind: "store", col: 2, row: 1 },
        { id: "kafka", kind: "stream", col: 3, row: 0 },
      ],
      edges: [
        { from: "gateway", to: "booking" },
        { from: "gateway", to: "payment" },
        { from: "booking", to: "redis" },
        { from: "booking", to: "pg" },
        { from: "payment", to: "pg" },
        { from: "pg", to: "kafka" },
      ],
    },
  },
  {
    id: "boowie",
    slug: "boowie",
    name: "Boowie",
    color: "#ea8a55",
    ink: "#210e04",
    codename: "BOOWIE",
    station: "labs",
    status: "live",
    environment: "production",
    variant: "reader",
    host: "boowie.app",
    liveUrl: "https://boowie.app/",
    stack: [
      "Next.js",
      "TypeScript",
      "IndexedDB",
      "OPFS",
      "Service Worker",
      "Web Audio",
    ],
    metrics: [
      { id: "formats", value: "5", basis: "observed" },
      { id: "store", value: "82", basis: "observed" },
      { id: "offline", value: "Offline", basis: "observed" },
      { id: "sounds", value: "7", basis: "observed" },
      { id: "achievements", value: "17", basis: "observed" },
    ],
    design: {
      nodes: [
        { id: "files", kind: "entry", col: 0, row: 0 },
        { id: "store", kind: "entry", col: 0, row: 1 },
        { id: "parsers", kind: "service", col: 1, row: 0 },
        { id: "dexie", kind: "store", col: 2, row: 0 },
        { id: "opfs", kind: "store", col: 2, row: 1 },
        { id: "reader", kind: "service", col: 3, row: 0 },
        { id: "sw", kind: "service", col: 3, row: 1 },
      ],
      edges: [
        { from: "files", to: "parsers" },
        { from: "store", to: "parsers" },
        { from: "parsers", to: "dexie" },
        { from: "parsers", to: "opfs" },
        { from: "dexie", to: "reader" },
        { from: "opfs", to: "reader" },
        { from: "sw", to: "reader" },
      ],
    },
  },
  {
    id: "wovie_next",
    slug: "wovie",
    name: "Wovie",
    color: "#f4bc4b",
    ink: "#1d1503",
    codename: "WOVIE",
    station: "labs",
    status: "build",
    environment: "demo",
    host: "wovienext.vercel.app",
    liveUrl: "https://wovienext.vercel.app/",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "TMDB API"],
    metrics: [
      { id: "route", value: "< 90ms", basis: "target" },
      { id: "revalidate", value: "1 h", basis: "observed" },
    ],
    design: {
      nodes: [
        { id: "visitor", kind: "entry", col: 0, row: 0 },
        { id: "rsc", kind: "service", col: 1, row: 0 },
        { id: "isr", kind: "store", col: 2, row: 1 },
        { id: "prisma", kind: "service", col: 2, row: 0 },
        { id: "pg", kind: "store", col: 3, row: 0 },
        { id: "tmdb", kind: "model", col: 3, row: 1 },
      ],
      edges: [
        { from: "visitor", to: "rsc" },
        { from: "rsc", to: "isr" },
        { from: "rsc", to: "prisma" },
        { from: "prisma", to: "pg" },
        { from: "isr", to: "tmdb" },
      ],
    },
  },
  {
    id: "jo_plokhina",
    slug: "jo-plokhina",
    name: "J.O.Plokhina",
    color: "#b9a5f0",
    ink: "#1a1033",
    codename: "PLOKHINA",
    station: "commerce",
    client: true,
    status: "build",
    environment: "unreleased",
    host: "",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "Better Auth", "Vercel"],
    metrics: [
      { id: "race", value: "4 / 12", basis: "observed" },
      { id: "tests", value: "140", basis: "observed" },
      { id: "locations", value: "5", basis: "observed" },
      { id: "threats", value: "19", basis: "observed" },
    ],
    design: {
      nodes: [
        { id: "stalls", kind: "entry", col: 0, row: 0 },
        { id: "garages", kind: "entry", col: 0, row: 1 },
        { id: "owner", kind: "entry", col: 0, row: 2 },
        { id: "db", kind: "store", col: 1, row: 0 },
        { id: "site", kind: "service", col: 2, row: 0 },
        { id: "delivery", kind: "model", col: 2, row: 1 },
        { id: "payments", kind: "model", col: 2, row: 2 },
        { id: "notify", kind: "stream", col: 2, row: 3 },
        { id: "analytics", kind: "service", col: 2, row: 4 },
        { id: "markets", kind: "model", col: 2, row: 5 },
      ],
      edges: [
        { from: "stalls", to: "db" },
        { from: "garages", to: "db" },
        { from: "owner", to: "db" },
        { from: "db", to: "site" },
        { from: "db", to: "delivery" },
        { from: "db", to: "payments" },
        { from: "db", to: "notify" },
        { from: "db", to: "analytics" },
        { from: "db", to: "markets" },
      ],
    },
  },
];

export function projectBySlug(slug: string): ProjectCase | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

/**
 * The artifact a station puts in its frame: the first project registered
 * against it. `undefined` is a valid answer, not a gap to fill.
 */
export function projectForStation(station: StationId): ProjectCase | undefined {
  return PROJECTS.find((p) => p.station === station);
}
