import type { ReactNode } from "react";

/*
 * Flags are drawn as SVG because Windows shows no flag emoji, only two letters.
 * `art` is the crop used behind a tile, `disc` the square crop used in round marks.
 */
export type FlagCode = "ir" | "us" | "eu" | "ae" | "gb" | "tr" | "ca" | "ch" | "cn";

type Flag = { art: string; align: "xMin" | "xMid"; disc: string; body: ReactNode };

/** One five-pointed star as a path, first point at `turn` degrees from the top. */
function star(cx: number, cy: number, radius: number, turn = 0) {
  const points = Array.from({ length: 10 }, (_, k) => {
    const r = k % 2 ? radius * 0.382 : radius;
    const angle = ((turn + k * 36 - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`;
  });
  return `M${points.join("L")}z`;
}

const STRIPE = 40 / 13;
const US_STARS = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: row % 2 ? 5 : 6 }, (_, col) =>
    star((row % 2 ? 4 : 2) + col * 4, ((row + 1) * STRIPE * 7) / 10, 1.2)
  ).join("")
).join("");

const EU_STARS = Array.from({ length: 12 }, (_, k) => {
  const angle = (k * Math.PI) / 6;
  return star(30 + 13.33 * Math.sin(angle), 20 - 13.33 * Math.cos(angle), 2.22);
}).join("");

/** Each small star of the Chinese flag points at the centre of the large one. */
const CN_STARS = [[20, 4], [24, 8], [24, 14], [20, 18]]
  .map(([x, y]) => star(x, y, 2, (Math.atan2(10 - y, 10 - x) * 180) / Math.PI + 90))
  .join("");

export const FLAGS: Record<FlagCode, Flag> = {
  ir: {
    art: "0 0 60 40", align: "xMid", disc: "10 0 40 40",
    body: (
      <>
        <path fill="#fff" d="M0 0h60v40H0z" />
        <path fill="#239f40" d="M0 0h60v13.33H0z" />
        <path fill="#da0000" d="M0 26.67h60V40H0z" />
      </>
    )
  },
  us: {
    art: "0 0 60 40", align: "xMin", disc: "0 0 40 40",
    body: (
      <>
        <path fill="#fff" d="M0 0h60v40H0z" />
        <path
          fill="#b22234"
          d={Array.from({ length: 7 }, (_, k) => `M0 ${(k * 2 * STRIPE).toFixed(3)}h60v${STRIPE.toFixed(3)}H0z`).join("")}
        />
        <path fill="#3c3b6e" d={`M0 0h24v${(STRIPE * 7).toFixed(3)}H0z`} />
        <path fill="#fff" d={US_STARS} />
      </>
    )
  },
  eu: {
    art: "0 0 60 40", align: "xMid", disc: "10 0 40 40",
    body: (
      <>
        <path fill="#039" d="M0 0h60v40H0z" />
        <path fill="#fc0" d={EU_STARS} />
      </>
    )
  },
  ae: {
    art: "0 0 60 40", align: "xMin", disc: "0 0 40 40",
    body: (
      <>
        <path fill="#fff" d="M0 0h60v40H0z" />
        <path fill="#00732f" d="M0 0h60v13.33H0z" />
        <path d="M0 26.67h60V40H0z" />
        <path fill="#f00" d="M0 0h15v40H0z" />
      </>
    )
  },
  gb: {
    art: "0 0 60 30", align: "xMid", disc: "15 0 30 30",
    body: (
      <>
        <path fill="#012169" d="M0 0h60v30H0z" />
        <path stroke="#fff" strokeWidth="6" d="M0 0l60 30M60 0L0 30" />
        <path
          fill="#c8102e"
          d="M0 0l30 15h-4.47L0 2.24zM60 30L30 15h4.47L60 27.76zM0 30l30-15v2.24L4.47 30zM60 0L30 15v-2.24L55.53 0z"
        />
        <path fill="#fff" d="M25 0h10v10h25v10H35v10H25V20H0V10h25z" />
        <path fill="#c8102e" d="M27 0h6v12h27v6H33v12h-6V18H0v-6h27z" />
      </>
    )
  },
  tr: {
    art: "6 0 54 40", align: "xMin", disc: "5 0 40 40",
    body: (
      <>
        <path fill="#e30a17" d="M0 0h60v40H0z" />
        <circle cx="20" cy="20" r="10" fill="#fff" />
        <circle cx="22.5" cy="20" r="8" fill="#e30a17" />
        <path fill="#fff" d={star(32.8, 20, 5, -90)} />
      </>
    )
  },
  ca: {
    art: "0 0 9600 4800", align: "xMid", disc: "2400 0 4800 4800",
    body: (
      <>
        <path fill="#d80621" d="M0 0h9600v4800H0z" />
        <path
          fill="#fff"
          d="M2400 0h4800v4800H2400zm2490 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z"
        />
      </>
    )
  },
  ch: {
    art: "12 0 48 40", align: "xMin", disc: "10 0 40 40",
    body: (
      <>
        <path fill="#da291c" d="M0 0h60v40H0z" />
        <path fill="#fff" d="M26 8h8v8h8v8h-8v8h-8v-8h-8v-8h8z" />
      </>
    )
  },
  cn: {
    art: "0 0 60 40", align: "xMin", disc: "0 -8 36 36",
    body: (
      <>
        <path fill="#ee1c25" d="M0-10h60v60H0z" />
        <path fill="#ff0" d={star(10, 10, 6) + CN_STARS} />
      </>
    )
  }
};
