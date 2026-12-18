import type { CSSProperties } from "react";

import {
  ARC_INNER,
  ARC_MID,
  ARC_OUTER,
  BEACON,
  CELL_PITCH,
  CELL_SIZE,
  CORE,
  CORE_X,
  CORE_Y,
  EXO_TAG_D,
  EXO_TAG_MARK,
  EXO_WORD_D,
  RAYS,
  WIND,
  type Cell,
} from "../core/emblemGeometry";
import { cx } from "./utils";

const at = (a: number, b: number, size: number) => ({
  x: CORE_X + a * CELL_PITCH - size / 2,
  y: CORE_Y + b * CELL_PITCH - size / 2,
});

function Cells({ cells, size, part }: { cells: Cell[]; size: number; part: string }) {
  return (
    <g className={`exo-emblem-${part}`}>
      {cells.map(([a, b], i) => (
        <rect
          key={`${a},${b}`}
          data-cell=""
          {...at(a, b, size)}
          width={size}
          height={size}
          style={{ "--exo-cell-i": String(i) } as CSSProperties}
        />
      ))}
    </g>
  );
}

const WIND_COLUMNS = Array.from(new Set(WIND.map(([a]) => a))).map((a) => WIND.filter(([column]) => column === a));

export function ExosphereEmblem({ className, label = "Heliosphere Security Command" }: { className?: string; label?: string }) {
  const beacon = at(BEACON[0], BEACON[1], CELL_SIZE.beacon);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 680 200"
      width="680"
      height="200"
      role="img"
      aria-label={label}
      data-emblem="exosphere"
      className={cx("exo-emblem", className)}
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern id="exo-emblem-grid" x="0" y="4" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect x="3.2" y="3.2" width="1.6" height="1.6" className="exo-emblem-griddot" />
        </pattern>
      </defs>
      <g className="exo-emblem-icon">
        <rect className="exo-emblem-gridfill" x="24" y="24" width="208" height="208" fill="url(#exo-emblem-grid)" />
        <g className="exo-emblem-brackets" fill="none" strokeWidth="4" strokeLinecap="square">
          <path d="M20 52V20h32" />
          <path d="M204 20h32v32" />
          <path d="M236 204v32h-32" />
          <path d="M52 236H20v-32" />
        </g>
        <Cells cells={RAYS} size={CELL_SIZE.ray} part="rays" />
        <g className="exo-emblem-arc">
          <Cells cells={ARC_INNER} size={CELL_SIZE.inner} part="arc-inner" />
          <Cells cells={ARC_MID} size={CELL_SIZE.mid} part="arc-mid" />
          <Cells cells={ARC_OUTER} size={CELL_SIZE.outer} part="arc-outer" />
        </g>
        <Cells cells={CORE} size={CELL_SIZE.core} part="core" />
        <g className="exo-emblem-wind">
          {WIND_COLUMNS.map((column, i) => (
            <g key={column[0]?.[0] ?? i} className="exo-emblem-wind-column" style={{ "--exo-cell-i": String(i) } as CSSProperties}>
              {column.map(([a, b, size, opacity]) => (
                <rect key={b} data-cell="" {...at(a, b, size)} width={size} height={size} opacity={opacity} />
              ))}
            </g>
          ))}
        </g>
        <rect className="exo-emblem-beacon" data-cell="" {...beacon} width={CELL_SIZE.beacon} height={CELL_SIZE.beacon} />
      </g>
      <g className="exo-emblem-wordmark" shapeRendering="geometricPrecision">
        <path className="exo-emblem-word" d={EXO_WORD_D} />
        <rect className="exo-emblem-tagmark" x={EXO_TAG_MARK.x} y={EXO_TAG_MARK.y} width={EXO_TAG_MARK.size} height={EXO_TAG_MARK.size} />
        <path className="exo-emblem-tag" d={EXO_TAG_D} />
      </g>
    </svg>
  );
}
