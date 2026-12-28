import type { ReactNode } from "react";
import type { Motif, TileVisual } from "@/lib/market/asset-visuals";

const C = 100;

function polar(radius: number, degrees: number) {
  const angle = ((degrees - 90) * Math.PI) / 180;
  // Rounded so the server and the browser print identical markup.
  return `${(C + radius * Math.cos(angle)).toFixed(2)},${(C + radius * Math.sin(angle)).toFixed(2)}`;
}

/** Star polygon {points/step}: joins every `step`-th vertex, as in girih drawings. */
function star(points: number, step: number, radius: number, turn = 0) {
  const loops = gcd(points, step);
  return Array.from({ length: loops }, (_, loop) => (
    <polygon
      key={`${points}-${step}-${radius}-${loop}`}
      points={Array.from({ length: points / loops }, (_, k) =>
        polar(radius, turn + ((loop + k * step) * 360) / points)
      ).join(" ")}
    />
  ));
}

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

function engraving(motif: Motif): ReactNode {
  switch (motif.kind) {
    case "star":
      return (
        <>
          {star(16, 6, 97)}
          {star(8, 3, 74, 22.5)}
          {star(8, 2, 53)}
          <circle cx={C} cy={C} r={97} />
          <circle cx={C} cy={C} r={34} />
        </>
      );
    case "rosette":
      return Array.from({ length: motif.petals }, (_, k) => (
        <ellipse
          key={k}
          cx={C}
          cy={C}
          rx={97}
          ry={motif.waist}
          transform={`rotate(${((180 / motif.petals) * k).toFixed(2)} ${C} ${C})`}
        />
      ));
    case "coin":
      return (
        <>
          <circle cx={C} cy={C} r={93} strokeWidth={8} strokeDasharray="1.6 3.27" />
          <circle cx={C} cy={C} r={85} />
          <circle cx={C} cy={C} r={81} />
          {Array.from({ length: motif.rays }, (_, k) => (
            <line
              key={k}
              x1={C}
              y1={k % 2 ? 34 : 26}
              x2={C}
              y2={62}
              transform={`rotate(${((360 / motif.rays) * k).toFixed(2)} ${C} ${C})`}
            />
          ))}
          <circle cx={C} cy={C} r={36} />
        </>
      );
    case "globe":
      return (
        <>
          <circle cx={C} cy={C} r={95} />
          {[32, 62, 84].map((rx) => (
            <ellipse key={rx} cx={C} cy={C} rx={rx} ry={95} />
          ))}
          {[-66, -44, -22, 0, 22, 44, 66].map((y) => {
            const half = Math.sqrt(95 ** 2 - y ** 2);
            return (
              <line
                key={y}
                x1={(C - half).toFixed(2)}
                y1={C + y}
                x2={(C + half).toFixed(2)}
                y2={C + y}
              />
            );
          })}
        </>
      );
    case "facet":
      return (
        <>
          {Array.from({ length: motif.turns }, (_, k) =>
            star(motif.sides, 1, 97, (360 / motif.sides / motif.turns) * k)
          )}
        </>
      );
  }
}

/** Decorative: the tile's own text always names the asset. */
export function TileArt({ visual, className = "" }: { visual: TileVisual; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={`tile-art ${className}`} aria-hidden="true">
      <g className="tile-art-lines">{engraving(visual.motif)}</g>
      <text x={C} y={C} className="tile-art-glyph" data-long={visual.glyph.length > 1}>
        {visual.glyph}
      </text>
    </svg>
  );
}

/** Small round version for lists and pickers. */
export function Medallion({ visual }: { visual: TileVisual }) {
  return (
    <span className={`medallion glaze-${visual.glaze}`} aria-hidden="true">
      <span data-long={visual.glyph.length > 1}>{visual.glyph}</span>
    </span>
  );
}
