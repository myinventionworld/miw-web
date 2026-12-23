import type { ArchEdge, ArchNode } from "./projects";

/**
 * Architecture diagrams are laid out on a declared grid, not force-directed.
 * A diagram that moves its own boxes between renders is a diagram nobody can
 * point at in a meeting.
 */

const PAD = 16;
const NODE_W = 152;
/** Column step. Annotated edges need a gap wide enough for "zámek místa". */
const COL_W = 178;
const COL_W_LABELLED = 228;
const NODE_H = 46;
const ROW_GAP = 80;

/**
 * Colours are the page's own variables, so the same drawing reads on the dark
 * flight deck and on the light case-study pages. Services and streams take the
 * link colour; stores and models a strong neutral; entry points stay quiet.
 */
const mix = (v: string, pct: number) =>
  `color-mix(in srgb, var(${v}) ${pct}%, transparent)`;

const KIND: Record<ArchNode["kind"], { stroke: string; text: string }> = {
  entry: { stroke: mix("--color-zinc", 45), text: "var(--color-zinc)" },
  service: { stroke: mix("--color-comet", 70), text: "var(--color-white)" },
  store: { stroke: mix("--color-white", 45), text: "var(--color-white)" },
  stream: { stroke: mix("--color-comet", 70), text: "var(--color-white)" },
  model: { stroke: mix("--color-white", 45), text: "var(--color-white)" },
};

const LABEL_FONT = "ui-monospace, SFMono-Regular, monospace";
const NODE_FONT = "Onest Variable, ui-sans-serif, system-ui, sans-serif";

interface DiagramProps {
  nodes: (ArchNode & { label: string })[];
  edges: (ArchEdge & { label?: string })[];
  label: string;
}

function ArrowMarker({ id }: { id: string }) {
  return (
    <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,1 L7,4 L0,7 z" style={{ fill: mix("--color-white", 50) }} />
    </marker>
  );
}

function EdgeLabel({ x, y, size = 9.5, children }: { x: number; y: number; size?: number; children: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontFamily={LABEL_FONT}
      letterSpacing="0.1em"
      style={{ fill: "var(--color-zinc)", stroke: "var(--color-void)" }}
      strokeWidth="4"
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}

/**
 * Labels arrive resolved. The grid is this component's, the language is the
 * caller's — an edge with no annotation is an empty string here, not a flag in
 * the data that someone has to keep in sync with the copy.
 */
export function ArchDiagram(props: DiagramProps) {
  return (
    <>
      <TallDiagram {...props} />
      <WideDiagram {...props} />
    </>
  );
}

function WideDiagram({ nodes, edges, label }: DiagramProps) {
  const maxCol = Math.max(...nodes.map((n) => n.col));
  const labelled = edges.some((e) => e.label);
  const colW = labelled ? COL_W_LABELLED : COL_W;
  const width = PAD * 2 + maxCol * colW + NODE_W;

  // Each column is centred on the band independently, so a column with one
  // node sits level with the middle of a column with three.
  const rowsIn = new Map<number, number>();
  for (const n of nodes)
    rowsIn.set(n.col, Math.max(rowsIn.get(n.col) ?? 0, n.row + 1));
  const maxRows = Math.max(...rowsIn.values());
  const height = PAD * 2 + (maxRows - 1) * ROW_GAP + NODE_H;
  const mid = height / 2;

  const pos = new Map<string, { x: number; y: number }>();
  for (const n of nodes) {
    const count = rowsIn.get(n.col) ?? 1;
    pos.set(n.id, {
      x: PAD + n.col * colW,
      y: mid - NODE_H / 2 + (n.row - (count - 1) / 2) * ROW_GAP,
    });
  }

  return (
    <div className="hidden md:block">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        className="h-auto max-w-full"
        role="img"
        aria-label={label}
      >
        <defs>
          <ArrowMarker id="arrow" />
        </defs>

        {edges.map((e, i) => {
          const a = pos.get(e.from);
          const b = pos.get(e.to);
          if (!a || !b) return null;

          const x1 = a.x + NODE_W;
          const y1 = a.y + NODE_H / 2;
          const x2 = b.x;
          const y2 = b.y + NODE_H / 2;
          const cx = (x1 + x2) / 2;

          return (
            <g key={`${e.from}-${e.to}`}>
              <path
                d={`M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2},${y2}`}
                fill="none"
                style={{ stroke: mix("--color-white", 28) }}
                strokeWidth="1.2"
                markerEnd="url(#arrow)"
              />
              <path
                d={`M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2 - 6},${y2}`}
                fill="none"
                pathLength={100}
                className="arch-flow"
                style={{
                  stroke: "var(--color-comet)",
                  animationDelay: `${(i % 5) * -0.45}s`,
                }}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {e.label && (
                <EdgeLabel x={cx} y={(y1 + y2) / 2 - 7}>
                  {e.label}
                </EdgeLabel>
              )}
            </g>
          );
        })}

        {nodes.map((n) => {
          const p = pos.get(n.id)!;
          const tone = KIND[n.kind];
          return (
            <g key={n.id}>
              <rect
                x={p.x}
                y={p.y}
                width={NODE_W}
                height={NODE_H}
                rx="6"
                style={{ fill: "var(--color-void)", stroke: tone.stroke }}
                strokeWidth="1"
              />
              <text
                x={p.x + NODE_W / 2}
                y={p.y + NODE_H / 2 + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="500"
                fontFamily={NODE_FONT}
                style={{ fill: tone.text }}
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const TALL_W = 344;
const TALL_H = 54;
const TALL_GUTTER = 36;
const TALL_ROW_GAP = 14;
const TALL_RANK_GAP = 68;
/** Average advance of one character at the size the boxes use. */
const CHAR_W = 7.4;

/** Breaks a label into as few lines as fit the box, keeping "·" at the end of a line. */
function wrap(label: string, width: number): string[] {
  const words = label.replaceAll(" ·", "\u00a0·").split(" ");
  const max = Math.floor(width / CHAR_W);
  if (label.length <= max) return [label];
  let best = [label];
  let bestLen = label.length;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const len = Math.max(...lines.map((l) => l.length));
    if (len < bestLen) {
      best = lines;
      bestLen = len;
    }
  }
  return best;
}

interface Box {
  x: number;
  y: number;
  w: number;
}

/**
 * The same graph for a phone, read from top to bottom. A step with up to three
 * boxes is one row; a longer one folds into two columns, and its arrows come
 * down the gutter between them.
 */
function TallDiagram({ nodes, edges, label }: DiagramProps) {
  const ranks: DiagramProps["nodes"][] = [];
  for (const n of nodes) (ranks[n.col] ??= []).push(n);

  const pos = new Map<string, Box>();
  const folded = new Set<string>();
  let y = 1;
  for (const rank of ranks) {
    rank.sort((a, b) => a.row - b.row);
    const fold = rank.length > 3;
    const across = fold ? 2 : rank.length;
    const gutter = across === 3 ? 12 : TALL_GUTTER;
    const w = across === 1 ? 200 : (TALL_W - 2 - gutter * (across - 1)) / across;
    const left = (TALL_W - w * across - gutter * (across - 1)) / 2;
    rank.forEach((n, i) => {
      pos.set(n.id, {
        x: left + (i % across) * (w + gutter),
        y: y + Math.floor(i / across) * (TALL_H + TALL_ROW_GAP),
        w,
      });
      if (fold) folded.add(n.id);
    });
    const lines = Math.ceil(rank.length / across);
    y += lines * TALL_H + (lines - 1) * TALL_ROW_GAP + TALL_RANK_GAP;
  }
  const height = y - TALL_RANK_GAP + 1;

  return (
    <svg
      viewBox={`0 0 ${TALL_W} ${height}`}
      className="mx-auto block h-auto w-full max-w-[27rem] md:hidden"
      role="img"
      aria-label={label}
    >
      <defs>
        <ArrowMarker id="arrow-tall" />
      </defs>

      {edges.map((e, i) => {
        const a = pos.get(e.from);
        const b = pos.get(e.to);
        if (!a || !b) return null;

        const ax = a.x + a.w / 2;
        const bx = b.x + b.w / 2;
        let d: string;
        let lx = ax;
        let ly = a.y + TALL_H;
        if (a.y === b.y) {
          const back = a.x > b.x;
          const my = a.y + TALL_H / 2;
          d = `M${back ? a.x : a.x + a.w},${my} L${back ? b.x + b.w : b.x},${my}`;
          lx = (a.x + b.x + (back ? b.w : a.w)) / 2;
          ly = my - 8;
        } else if (folded.has(e.to)) {
          const side = b.x > ax ? b.x : b.x + b.w;
          const my = b.y + TALL_H / 2;
          const turn = Math.abs(side - ax);
          d = `M${ax},${a.y + TALL_H} V${my - turn} Q${ax},${my} ${side},${my}`;
          ly += 22;
        } else {
          const y1 = a.y + TALL_H;
          const my = (y1 + b.y) / 2;
          d = `M${ax},${y1} C${ax},${my} ${bx},${my} ${bx},${b.y}`;
          const fans = edges.filter((o) => o.from === e.from && o.label).length > 1;
          const at = fans ? 0.62 : 0.3;
          lx = ax + (bx - ax) * at * at * (3 - 2 * at);
          ly = y1 + (b.y - y1) * (1.5 * at * (1 - at) + at ** 3) + 3;
        }

        return (
          <g key={`${e.from}-${e.to}`}>
            <path d={d} fill="none" style={{ stroke: mix("--color-white", 28) }} strokeWidth="1.2" markerEnd="url(#arrow-tall)" />
            <path
              d={d}
              fill="none"
              pathLength={100}
              className="arch-flow"
              style={{ stroke: "var(--color-comet)", animationDelay: `${(i % 5) * -0.45}s` }}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {e.label && (
              <EdgeLabel x={lx} y={ly} size={10.5}>
                {e.label}
              </EdgeLabel>
            )}
          </g>
        );
      })}

      {nodes.map((n) => {
        const p = pos.get(n.id)!;
        const tone = KIND[n.kind];
        const lines = wrap(n.label, p.w - 16);
        const cx = p.x + p.w / 2;
        return (
          <g key={n.id}>
            <rect
              x={p.x}
              y={p.y}
              width={p.w}
              height={TALL_H}
              rx="6"
              style={{ fill: "var(--color-void)", stroke: tone.stroke }}
              strokeWidth="1"
            />
            <text textAnchor="middle" fontSize="13" fontWeight="500" fontFamily={NODE_FONT} style={{ fill: tone.text }}>
              {lines.map((line, i) => (
                <tspan key={line} x={cx} y={p.y + TALL_H / 2 + 4.5 + (i - (lines.length - 1) / 2) * 17}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
