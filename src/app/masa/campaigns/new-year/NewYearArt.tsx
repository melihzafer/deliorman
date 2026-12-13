import styles from "./newYear.module.scss";

interface NewYearArtProps {
  className?: string;
}

interface Trail {
  path: string;
  tip: { x: number; y: number; r: number };
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Repeatable "random" in 0..1, so the artwork looks the same on every render. */
function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

interface TrailOptions {
  count: number;
  radius: number;
  /** How far the tips sag, as a share of the radius. */
  gravity: number;
  width: number;
  seed: number;
}

/**
 * Sparks thrown from 0,0: slivers that start at nothing, widen towards the tip
 * and bend down as they slow. Uneven angles and lengths keep them from reading
 * as a clip-art star.
 */
function buildTrails({ count, radius, gravity, width, seed }: TrailOptions): Trail[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((i + (noise(seed + i) - 0.5) * 0.7) / count) * Math.PI * 2;
    const length = radius * (0.68 + noise(seed + i * 3.7) * 0.32);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const tipX = cos * length;
    const tipY = sin * length + gravity * length;
    const bendX = cos * length * 0.62;
    const bendY = sin * length * 0.62 + gravity * length * 0.12;

    // Half-width at the tip, measured across the direction the spark is falling.
    const dx = tipX - bendX;
    const dy = tipY - bendY;
    const span = Math.hypot(dx, dy) || 1;
    const offX = (-dy / span) * width;
    const offY = (dx / span) * width;

    return {
      path: `M${round(cos * 3)} ${round(sin * 3)}Q${round(bendX + offX * 0.5)} ${round(bendY + offY * 0.5)} ${round(tipX + offX)} ${round(tipY + offY)}L${round(tipX - offX)} ${round(tipY - offY)}Q${round(bendX - offX * 0.5)} ${round(bendY - offY * 0.5)} ${round(cos * 3)} ${round(sin * 3)}Z`,
      tip: { x: round(tipX), y: round(tipY), r: round(width * (0.9 + noise(seed + i * 9.1) * 0.7)) },
    };
  });
}

/** Rings of loose sparks, smaller towards the centre. */
function buildSparks(rings: { radius: number; count: number; size: number }[], seed: number) {
  return rings.flatMap((ring, ringIndex) =>
    Array.from({ length: ring.count }, (_, i) => {
      const key = seed + ringIndex * 50 + i;
      const angle = ((i + ringIndex * 0.5 + (noise(key) - 0.5) * 0.35) / ring.count) * Math.PI * 2;
      const distance = ring.radius * (0.92 + noise(key * 2.3) * 0.16);
      return {
        x: round(Math.cos(angle) * distance),
        y: round(Math.sin(angle) * distance + distance * 0.08),
        r: round(ring.size * (0.75 + noise(key * 5.9) * 0.5)),
      };
    }),
  );
}

const CHRYSANTHEMUM = buildTrails({ count: 34, radius: 62, gravity: 0.13, width: 0.95, seed: 4 });
const CHRYSANTHEMUM_HEART = buildTrails({ count: 17, radius: 31, gravity: 0.08, width: 0.7, seed: 61 });
const WILLOW = buildTrails({ count: 22, radius: 40, gravity: 0.42, width: 0.75, seed: 23 });
const PEONY = buildSparks(
  [
    { radius: 25, count: 20, size: 1.35 },
    { radius: 17.5, count: 14, size: 1.05 },
    { radius: 10, count: 8, size: 0.8 },
  ],
  90,
);

function Trails({ trails, fill, tipFill }: { trails: Trail[]; fill: string; tipFill: string }) {
  return (
    <>
      <path d={trails.map((trail) => trail.path).join("")} fill={fill} />
      <g fill={tipFill}>
        {trails.map(({ tip }) => (
          <circle key={`${tip.x},${tip.y}`} cx={tip.x} cy={tip.y} r={tip.r} />
        ))}
      </g>
    </>
  );
}

/**
 * Fireworks over the dark top of the invitation. Three different shells, cropped
 * by the edges like a view of the sky; the top right stays free for the close
 * button. Each burst is drawn around 0,0 so CSS can scale it from its centre.
 */
export function NewYearArt({ className }: NewYearArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 358 112"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Trails are faint at the centre and burn brightest at the tip. */}
        <radialGradient id="nyTrailGold" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="64">
          <stop offset="0.05" stopColor="#d4af37" stopOpacity="0.1" />
          <stop offset="0.55" stopColor="#e0b94f" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fbe6a2" />
        </radialGradient>
        <radialGradient id="nyTrailHeart" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="32">
          <stop offset="0.1" stopColor="#fff8eb" stopOpacity="0.2" />
          <stop offset="1" stopColor="#fff8eb" />
        </radialGradient>
        <radialGradient id="nyTrailWillow" gradientUnits="userSpaceOnUse" cx="0" cy="6" r="52">
          <stop offset="0" stopColor="#f3cf74" stopOpacity="0.9" />
          <stop offset="1" stopColor="#c8902f" stopOpacity="0.55" />
        </radialGradient>
      </defs>

      <g transform="translate(104 50)">
        <g className={styles.burst}>
          <Trails trails={CHRYSANTHEMUM} fill="url(#nyTrailGold)" tipFill="#fbe6a2" />
          <Trails trails={CHRYSANTHEMUM_HEART} fill="url(#nyTrailHeart)" tipFill="#fff8eb" />
        </g>
      </g>

      <g transform="translate(232 37)">
        <g className={`${styles.burst} ${styles.burstSecond}`}>
          <Trails trails={WILLOW} fill="url(#nyTrailWillow)" tipFill="#eec25f" />
        </g>
      </g>

      <g transform="translate(290 81)">
        <g className={`${styles.burst} ${styles.burstThird}`} fill="#f4a08c">
          {PEONY.map((spark) => (
            <circle key={`${spark.x},${spark.y}`} cx={spark.x} cy={spark.y} r={spark.r} />
          ))}
        </g>
      </g>

      {/* A shell still climbing */}
      <path d="M20 112C21 98 23 87 27 77C24.6 87 23 98 22.2 112Z" fill="#e0b94f" opacity="0.7" />
      <circle cx="27.2" cy="76" r="1.5" fill="#fff8eb" />
    </svg>
  );
}
