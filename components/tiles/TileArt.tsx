import type { ReactNode } from "react";
import { FLAGS } from "@/components/tiles/flags";
import type { CryptoCode, Mark, TileVisual } from "@/lib/market/asset-visuals";

/* ── Crypto: each coin's own logo, drawn on a 32-unit grid. */
const CRYPTO: Record<CryptoCode, { color: string; logo: ReactNode }> = {
  btc: {
    color: "#f7931a",
    logo: (
      <path d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z" />
    )
  },
  eth: {
    color: "#627eea",
    logo: (
      <>
        <path fillOpacity=".6" d="M16.498 4v8.87l7.497 3.35z" />
        <path d="M16.498 4L9 16.22l7.498-3.35z" />
        <path fillOpacity=".6" d="M16.498 21.968v6.027L24 17.616z" />
        <path d="M16.498 27.995v-6.028L9 17.616z" />
        <path fillOpacity=".2" d="M16.498 20.573l7.497-4.353-7.497-3.348z" />
        <path fillOpacity=".6" d="M9 16.22l7.498 4.353v-7.701z" />
      </>
    )
  },
  usdt: {
    color: "#26a17b",
    logo: (
      <path d="M17.922 17.383v-.002c-.11.008-.677.042-1.942.042-1.01 0-1.721-.03-1.971-.042v.003c-3.888-.171-6.79-.848-6.79-1.658 0-.809 2.902-1.486 6.79-1.66v2.644c.254.018.982.061 1.988.061 1.207 0 1.812-.05 1.925-.06v-2.643c3.88.173 6.775.85 6.775 1.658 0 .81-2.895 1.485-6.775 1.657m0-3.59v-2.366h5.414V7.819H8.595v3.608h5.414v2.365c-4.4.202-7.709 1.074-7.709 2.118 0 1.044 3.309 1.915 7.709 2.118v7.582h3.913v-7.584c4.393-.202 7.694-1.073 7.694-2.116 0-1.043-3.301-1.914-7.694-2.117" />
    )
  }
};

/** A cast bar seen slightly from above: top face, front face, stamp. */
function Ingot({ x, y, stamp }: { x: number; y: number; stamp?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#ffe9a6" d="M16 0h52l10 12H6z" />
      <path fill="#f3c64f" d="M6 12h72l6 26H0z" />
      <path fill="#d69c26" d="M1.2 33h81.6L84 38H0z" />
      {stamp ? <text x="42" y="24" className="mark-stamp" fontSize={stamp.length > 2 ? 14 : 17}>{stamp}</text> : null}
    </g>
  );
}

function Coin({ glyph }: { glyph: string }) {
  return (
    <>
      <circle cx="50" cy="50" r="48" fill="#d69c26" />
      <circle cx="50" cy="50" r="45.5" fill="none" stroke="#a8700f" strokeWidth="5" strokeDasharray="1.4 2.17" />
      <circle cx="50" cy="50" r="42" fill="#f3c64f" />
      <circle cx="50" cy="50" r="35" fill="none" stroke="#b98118" strokeWidth="1.5" strokeDasharray=".1 4.3" strokeLinecap="round" />
      <path fill="#ffe9a6" d="M50 8a42 42 0 0 0-42 42h4a38 38 0 0 1 38-38z" />
      <text x="50" y="51" className="mark-stamp" fontSize="42">{glyph}</text>
    </>
  );
}

/** Small round version for lists, pickers and strips. */
export function Medallion({ visual }: { visual: TileVisual }) {
  return (
    <span className="medallion" aria-hidden="true">
      <MarkDisc mark={visual.mark} />
    </span>
  );
}

function MarkDisc({ mark }: { mark: Mark }) {
  switch (mark.kind) {
    case "flag":
      return <svg viewBox={FLAGS[mark.code].disc}>{FLAGS[mark.code].body}</svg>;
    case "crypto":
      return (
        <svg viewBox="0 0 32 32" fill="#fff">
          <path fill={CRYPTO[mark.code].color} d="M0 0h32v32H0z" />
          {CRYPTO[mark.code].logo}
        </svg>
      );
    case "coin":
      return <svg viewBox="0 0 100 100"><Coin glyph={mark.glyph} /></svg>;
    case "ingot":
      return (
        <svg viewBox="-12 -35 108 108">
          <path fill={mark.world ? "#0d6c72" : "#4b3408"} d="M-12-35H96V73H-12z" />
          <Ingot x={0} y={0} stamp={mark.stamp} />
        </svg>
      );
  }
}

/** Decorative: the tile's own text always names the asset. */
export function TileArt({ visual }: { visual: TileVisual }) {
  const { mark } = visual;
  if (mark.kind === "flag") {
    const { art, align, body } = FLAGS[mark.code];
    return (
      <svg viewBox={art} preserveAspectRatio={`${align}YMid slice`} className="tile-flag-art" aria-hidden="true">
        {body}
      </svg>
    );
  }
  if (mark.kind === "crypto") {
    return (
      <svg viewBox="4 3 24 26" className={`tile-art tile-art-${mark.code}`} fill="#fff" aria-hidden="true">
        {CRYPTO[mark.code].logo}
      </svg>
    );
  }
  if (mark.kind === "coin") {
    return (
      <svg viewBox="0 0 100 100" className="tile-art tile-art-coin" style={{ scale: mark.size }} aria-hidden="true">
        <Coin glyph={mark.glyph} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 176 100" className="tile-art tile-art-ingot" aria-hidden="true">
      {mark.stack ? (
        <>
          <Ingot x={46} y={14} stamp={mark.stamp} />
          <Ingot x={0} y={56} />
          <Ingot x={90} y={56} />
        </>
      ) : (
        <g transform="translate(4 8) scale(2)"><Ingot x={0} y={0} stamp={mark.stamp} /></g>
      )}
    </svg>
  );
}
