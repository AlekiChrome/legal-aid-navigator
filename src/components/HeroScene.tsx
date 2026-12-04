import type { ReactNode } from "react";

/**
 * A drawn Brooklyn evening: the bridge over the river, a row of brownstones
 * with stoops and a corner store, and a little life on the block. It's built
 * from shapes, so it's tiny to download, sharp on every screen and loops
 * seamlessly.
 *
 * Each moving part is its own layer that slides as a whole (clouds, bridge
 * traffic, the river, people, a car) or fades as a whole (windows lighting
 * up). Browsers can do that without redrawing the picture, so it stays smooth
 * on older phones. All motion stops for people who ask their device for
 * reduced motion, and when the pause button is pressed.
 */

const W = 1600;
const H = 900;

/** Small seeded random numbers, so the scene is the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKY = { top: "#1f3a58", mid: "#a8645a", low: "#eeb06a" };
const LIT = "#ffcf7a";

type Win = { x: number; y: number; w: number; h: number };
type House = { x: number; w: number; top: number; color: string; fireEscape: boolean; store: boolean; windows: Win[] };

const SIDEWALK = 820;

const town = (() => {
  const r = seeded(11);
  const colors = ["#6f4333", "#7d4c38", "#64402f", "#875640", "#734634", "#5d3a2c"];
  const houses: House[] = [];
  let x = -30;
  let i = 0;
  while (x < W + 30) {
    const w = 150 + Math.round(r() * 60);
    const top = 520 + Math.round(r() * 60);
    const store = i === 5;
    const fireEscape = !store && r() < 0.28;
    const rows = Math.floor((SIDEWALK - 70 - top) / 78);
    const windows: Win[] = [];
    for (let row = 0; row < rows; row++) {
      if (store && row === rows - 1) continue;
      for (let c = 0; c < 3; c++) {
        const ww = (w - 60) / 3 - 12;
        windows.push({ x: x + 30 + c * ((w - 60) / 3) + 6, y: top + 34 + row * 78, w: ww, h: 50 });
      }
    }
    houses.push({ x, w, top, color: colors[Math.floor(r() * colors.length)], fireEscape, store, windows });
    x += w + 3;
    i++;
  }
  const all = houses.flatMap((h) => h.windows);
  const pick = (seed: number, share: number) => {
    const rr = seeded(seed);
    return all.filter(() => rr() < share);
  };
  return { houses, alwaysLit: pick(3, 0.18), litA: pick(5, 0.22), litB: pick(9, 0.22) };
})();

const skyline = (() => {
  const r = seeded(4);
  const out: { x: number; w: number; h: number }[] = [];
  let x = 0;
  while (x < W) {
    const w = 34 + Math.round(r() * 70);
    out.push({ x, w, h: 90 + Math.round(r() * 250) });
    x += w + Math.round(r() * 10);
  }
  return out;
})();

const TOWERS = [430, 1170];
const DECK = 425;
const TOWER_TOP = 215;
const RIVER = { top: 470, bottom: 565 };

function Tower({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 46} y={TOWER_TOP} width={92} height={RIVER.top - TOWER_TOP + 10} fill="#2c2738" />
      <rect x={x - 52} y={TOWER_TOP - 8} width={104} height={14} rx={2} fill="#2c2738" />
      {[x - 30, x + 6].map((ax) => (
        <path key={ax} d={`M${ax} ${DECK - 8}v-120q12 -34 24 0v120z`} fill="#b97c64" opacity={0.9} />
      ))}
    </g>
  );
}

function Bridge() {
  const [a, b] = TOWERS;
  const mainCable = `M0 ${DECK - 40} Q${a / 2} ${DECK - 60} ${a} ${TOWER_TOP + 4} Q${(a + b) / 2} ${DECK - 30} ${b} ${TOWER_TOP + 4} Q${(b + W) / 2} ${DECK - 60} ${W} ${DECK - 40}`;
  const suspenders: ReactNode[] = [];
  for (let sx = 20; sx < W; sx += 26) {
    if (Math.abs(sx - a) < 50 || Math.abs(sx - b) < 50) continue;
    suspenders.push(<line key={sx} x1={sx} x2={sx} y1={cableY(sx)} y2={DECK} />);
  }
  return (
    <g>
      <g stroke="#2c2738" strokeWidth={1.4} opacity={0.55}>{suspenders}</g>
      {[a, b].map((t) =>
        [-1, 1].map((side) =>
          Array.from({ length: 6 }, (_, k) => (
            <line key={`${t}${side}${k}`} x1={t} y1={TOWER_TOP + 12} x2={t + side * (90 + k * 52)} y2={DECK} stroke="#2c2738" strokeWidth={1.2} opacity={0.5} />
          )),
        ),
      )}
      <path d={mainCable} stroke="#2c2738" strokeWidth={4} fill="none" />
      <rect x={0} y={DECK} width={W} height={16} fill="#2c2738" />
      <rect x={0} y={DECK + 16} width={W} height={4} fill="#3d3549" />
      {TOWERS.map((t) => (
        <Tower key={t} x={t} />
      ))}
    </g>
  );
}

/** Height of the main cable at x, matching the curve drawn above. */
function cableY(x: number) {
  const [a, b] = TOWERS;
  const q = (p0: number, p1: number, p2: number, t: number) => (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t ** 2 * p2;
  const top = TOWER_TOP + 4;
  if (x < a) return q(DECK - 40, DECK - 60, top, x / a);
  if (x < b) return q(top, DECK - 30, top, (x - a) / (b - a));
  return q(top, DECK - 60, DECK - 40, (x - b) / (W - b));
}

function Brownstone({ h }: { h: House }) {
  const door = h.x + h.w * 0.62;
  return (
    <g>
      <rect x={h.x} y={h.top} width={h.w} height={SIDEWALK - h.top} fill={h.color} />
      <rect x={h.x - 5} y={h.top - 16} width={h.w + 10} height={18} fill="#3b2219" />
      <rect x={h.x - 2} y={h.top + 2} width={h.w + 4} height={6} fill="#4a2b20" />
      {h.windows.map((w, i) => (
        <g key={i}>
          <rect x={w.x - 3} y={w.y - 5} width={w.w + 6} height={6} fill="#4a2b20" />
          <rect x={w.x} y={w.y} width={w.w} height={w.h} rx={2} fill="#2a1d22" />
        </g>
      ))}
      {h.store ? (
        <g>
          <rect x={h.x + 10} y={SIDEWALK - 92} width={h.w - 20} height={78} fill={LIT} opacity={0.85} />
          <path d={`M${h.x + 2} ${SIDEWALK - 112}h${h.w - 4}l-12 26h${-(h.w - 28)}z`} fill="#1f5c4a" />
          {Array.from({ length: Math.floor((h.w - 28) / 22) }, (_, k) => (
            <rect key={k} x={h.x + 16 + k * 22} y={SIDEWALK - 108} width={11} height={22} fill="#e8a33d" opacity={0.9} />
          ))}
        </g>
      ) : (
        <g>
          <rect x={door - 16} y={SIDEWALK - 118} width={32} height={58} rx={14} fill="#24161a" />
          <rect x={door - 22} y={SIDEWALK - 124} width={44} height={8} fill="#3b2219" />
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={door - 26 - k * 7} y={SIDEWALK - 60 + k * 12} width={52 + k * 14} height={12} fill="#4e3026" />
          ))}
          <path d={`M${door - 26} ${SIDEWALK - 70}l-34 70M${door + 26} ${SIDEWALK - 70}l34 70`} stroke="#1b1214" strokeWidth={3} />
        </g>
      )}
      {h.fireEscape &&
        h.windows
          .filter((_, i) => i % 3 === 0)
          .map((w, i) => (
            <g key={i} stroke="#1b1214" strokeWidth={2.4} fill="none">
              <path d={`M${w.x - 8} ${w.y + w.h + 8}h${w.w + 16}`} />
              <path d={`M${w.x - 8} ${w.y + w.h + 8}v-18M${w.x + w.w + 8} ${w.y + w.h + 8}v-18`} />
              <path d={`M${w.x + w.w} ${w.y + w.h + 8}l-${w.w} 70`} opacity={0.8} />
            </g>
          ))}
    </g>
  );
}

function Lamp({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 2.5} y={SIDEWALK - 150} width={5} height={160} fill="#14100f" />
      <path d={`M${x} ${SIDEWALK - 150}q0 -14 22 -14`} stroke="#14100f" strokeWidth={5} fill="none" />
      <rect x={x + 16} y={SIDEWALK - 168} width={20} height={8} rx={3} fill="#14100f" />
      <rect x={x + 19} y={SIDEWALK - 160} width={14} height={5} rx={2} fill={LIT} />
    </g>
  );
}

function Tree({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 5} y={SIDEWALK - 120} width={10} height={140} fill="#231a14" />
      <circle cx={x} cy={SIDEWALK - 150} r={62} fill="#2f4a32" />
      <circle cx={x - 38} cy={SIDEWALK - 126} r={40} fill="#2a4230" />
      <circle cx={x + 40} cy={SIDEWALK - 132} r={44} fill="#35523a" />
    </g>
  );
}

const LAMPS = [140, 560, 980, 1400];
const TREES = [330, 770, 1190];

/** Everything that doesn't move, in three depths so moving layers can pass between them. */
function StillLayer({ part }: { part: "sky" | "far" | "near" | "front" }) {
  return (
    <svg className="sc-layer" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      {part === "sky" && (
        <>
          <defs>
            <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={SKY.top} />
              <stop offset="0.38" stopColor={SKY.mid} />
              <stop offset="0.55" stopColor={SKY.low} />
            </linearGradient>
            <radialGradient id="sc-sun" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffe2ad" stopOpacity="0.95" />
              <stop offset="1" stopColor="#ffe2ad" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#sc-sky)" />
          <circle cx={1010} cy={400} r={150} fill="url(#sc-sun)" />
        </>
      )}
      {part === "far" && (
        <>
          <defs>
            <linearGradient id="sc-river" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7a6a74" />
              <stop offset="1" stopColor="#2c3446" />
            </linearGradient>
          </defs>
          <g fill="#4a4562" opacity={0.85}>
            {skyline.map((b, i) => (
              <rect key={i} x={b.x} y={RIVER.top - 5 - b.h} width={b.w} height={b.h + 10} />
            ))}
          </g>
          <rect x={0} y={RIVER.top} width={W} height={H - RIVER.top} fill="url(#sc-river)" />
          <Bridge />
        </>
      )}
      {part === "near" && (
        <>
          {town.houses.map((h, i) => (
            <Brownstone key={i} h={h} />
          ))}
          <g fill={LIT}>
            {town.alwaysLit.map((w, i) => (
              <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} rx={2} />
            ))}
          </g>
          <rect x={0} y={SIDEWALK} width={W} height={34} fill="#5b5550" />
          <rect x={0} y={SIDEWALK + 34} width={W} height={4} fill="#3f3a36" />
          <rect x={0} y={SIDEWALK + 38} width={W} height={H - SIDEWALK - 38} fill="#2b2a2d" />
        </>
      )}
      {part === "front" && (
        <>
          {TREES.map((x) => (
            <Tree key={x} x={x} />
          ))}
          {LAMPS.map((x) => (
            <Lamp key={x} x={x} />
          ))}
        </>
      )}
    </svg>
  );
}

/** A layer of windows that fades in and out as a whole, so lights seem to come on around the block. */
function WindowLights({ windows, className }: { windows: Win[]; className: string }) {
  return (
    <svg className={`sc-layer ${className}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <g fill={LIT}>
        {windows.map((w, i) => (
          <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} rx={2} />
        ))}
      </g>
    </svg>
  );
}

/**
 * A layer twice as wide as the scene that slides by half its width and
 * repeats. Its contents are drawn once and copied, so the loop has no seam.
 */
function Drift({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg className={`sc-drift ${className}`} viewBox={`0 0 ${W * 2} ${H}`} aria-hidden="true" focusable="false">
      <g>{children}</g>
      <g transform={`translate(${W} 0)`}>{children}</g>
    </svg>
  );
}

const clouds = (() => {
  const r = seeded(21);
  return Array.from({ length: 7 }, () => ({ x: r() * W, y: 70 + r() * 170, s: 0.6 + r() * 0.9 }));
})();

const lanes = (() => {
  const r = seeded(31);
  const dots = (n: number) => Array.from({ length: n }, () => r() * W).sort((a, b) => a - b);
  return { east: dots(16), west: dots(14) };
})();

function Person({ x, dog = false, flip = false }: { x: number; dog?: boolean; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${SIDEWALK + 8})${flip ? " scale(-1 1)" : ""}`} fill="#15110f">
      <circle cx={0} cy={-58} r={7} />
      <path d="M-7 -48h14l3 30h-6l-1 24h-4l-1 -22h-1l-1 22h-4l-1 -24h-6z" />
      {dog && (
        <g>
          <path d="M8 -36q20 10 32 28" stroke="#15110f" strokeWidth={1.4} fill="none" />
          <path d="M34 -10h22l4 -8 4 2 -2 10v8h-4v-6h-18v6h-4z" />
        </g>
      )}
    </g>
  );
}

function Car({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${SIDEWALK + 52})`}>
      <path d="M0 0h120l-6 -22h-26l-14 -18h-44l-16 18h-14z" fill="#1d2633" />
      <circle cx={24} cy={2} r={10} fill="#0c0c0e" />
      <circle cx={96} cy={2} r={10} fill="#0c0c0e" />
      <rect x={114} y={-16} width={8} height={6} rx={2} fill="#fff4d0" />
      <path d="M122 -14l120 -16v34z" fill="#fff4d0" opacity={0.16} />
      <rect x={-2} y={-16} width={6} height={6} rx={2} fill="#ff5a3c" />
    </g>
  );
}

export function HeroScene({ paused }: { paused: boolean }) {
  return (
    <div className={`scene${paused ? " is-paused" : ""}`} aria-hidden="true">
      <div className="scene-frame">
      <StillLayer part="sky" />
      <Drift className="sc-clouds">
        {clouds.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`} fill="#ffd7b5" opacity={0.2}>
            <ellipse cx={0} cy={0} rx={110} ry={22} />
            <ellipse cx={40} cy={-14} rx={60} ry={20} />
            <ellipse cx={-50} cy={-6} rx={50} ry={16} />
          </g>
        ))}
      </Drift>
      <StillLayer part="far" />
      <Drift className="sc-river">
        {Array.from({ length: 40 }, (_, i) => (
          <rect key={i} x={(i * 97) % W} y={RIVER.top + 10 + ((i * 37) % 75)} width={30 + ((i * 13) % 40)} height={2} rx={1} fill="#ffd9a6" opacity={0.35} />
        ))}
      </Drift>
      <Drift className="sc-east">
        {lanes.east.map((x, i) => (
          <circle key={i} cx={x} cy={DECK + 6} r={3} fill="#ff6a4a" />
        ))}
      </Drift>
      <Drift className="sc-west">
        {lanes.west.map((x, i) => (
          <circle key={i} cx={x} cy={DECK + 11} r={3.2} fill="#fff2c8" />
        ))}
      </Drift>
      <StillLayer part="near" />
      <WindowLights windows={town.litA} className="sc-lights-a" />
      <WindowLights windows={town.litB} className="sc-lights-b" />
      <StillLayer part="front" />
      <Drift className="sc-car">
        <Car x={200} />
      </Drift>
      <Drift className="sc-walk-east">
        <Person x={260} />
        <Person x={900} dog />
      </Drift>
      <Drift className="sc-walk-west">
        <Person x={520} flip />
        <Person x={1340} flip />
      </Drift>
      </div>
    </div>
  );
}
