import { useState, type CSSProperties, type ReactNode } from "react";

import { elideMiddle } from "../core/charts";
import {
  GROUP_COLOR,
  NODE_CODE,
  NODE_GROUP,
  NODE_WIDTH,
  PORT_Y,
  type WorkflowNodeKind,
  type WorkflowNodeStatus,
} from "../core/workflow";
import { cx } from "./utils";

/** G3: corner brackets mark at most one live selected/tracked entity per screen. */
export function ReticleFrame({
  size = 132,
  label,
  className,
  children,
}: {
  size?: number;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-kit="reticle" className={cx("exo-reticle", className)} style={{ width: size, height: size }}>
      <span className="exo-reticle-corner exo-reticle-tl" aria-hidden />
      <span className="exo-reticle-corner exo-reticle-tr" aria-hidden />
      <span className="exo-reticle-corner exo-reticle-bl" aria-hidden />
      <span className="exo-reticle-corner exo-reticle-br" aria-hidden />
      {children}
      {label && <span className="exo-reticle-label">{label}</span>}
    </div>
  );
}

export type AttackPathEdge = { from: string; to: string; edge_type: string };
export type AttackPathRecord = {
  id: string;
  source_principal: string;
  source_type?: "user" | "computer" | "group";
  target_principal: string;
  target_type?: "user" | "computer" | "group";
  hop_count: number;
  risk_score: "critical" | "high" | "medium" | "low";
  path_edges: readonly AttackPathEdge[];
};

function inferKind(name: string, explicit?: string): "user" | "computer" | "group" {
  if (explicit === "user" || explicit === "computer" || explicit === "group") return explicit;
  if (/ADMINS|HELPDESK|OPS-|GROUP/i.test(name)) return "group";
  if (/DC\d|LP\d|SRV|WS-|WKSTN/i.test(name)) return "computer";
  return "user";
}

export function AttackPathMap({ paths }: { paths: readonly AttackPathRecord[] }) {
  const [selectedId, setSelectedId] = useState(paths[0]?.id ?? "");
  const selected = paths.find((p) => p.id === selectedId) ?? paths[0];
  const activeEdges = new Set((selected?.path_edges ?? []).map((e) => `${e.from}->${e.to}`));
  const activeNodes = new Set<string>();
  for (const e of selected?.path_edges ?? []) {
    activeNodes.add(e.from);
    activeNodes.add(e.to);
  }

  // Assign rank (column) via BFS longest-path distance from roots
  const allNodes = new Map<string, "user" | "computer" | "group">();
  const indeg = new Map<string, number>();
  const adj = new Map<string, AttackPathEdge[]>();
  const uniqEdges = new Map<string, AttackPathEdge>();
  for (const p of paths) {
    allNodes.set(p.source_principal, inferKind(p.source_principal, p.source_type));
    allNodes.set(p.target_principal, inferKind(p.target_principal, p.target_type));
    for (const e of p.path_edges) {
      if (!allNodes.has(e.from)) allNodes.set(e.from, inferKind(e.from));
      if (!allNodes.has(e.to)) allNodes.set(e.to, inferKind(e.to));
      const key = `${e.from}->${e.to}:${e.edge_type}`;
      if (!uniqEdges.has(key)) {
        uniqEdges.set(key, e);
        adj.set(e.from, [...(adj.get(e.from) ?? []), e]);
        indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
      }
    }
  }
  const rank = new Map<string, number>();
  const queue = [...allNodes.keys()].filter((n) => (indeg.get(n) ?? 0) === 0);
  for (const n of queue) rank.set(n, 0);
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const r = rank.get(cur) ?? 0;
    for (const e of adj.get(cur) ?? []) {
      rank.set(e.to, Math.max(rank.get(e.to) ?? 0, r + 1));
      queue.push(e.to);
    }
  }
  const cols = new Map<number, string[]>();
  for (const [n, r] of rank.entries()) cols.set(r, [...(cols.get(r) ?? []), n]);
  const colCount = Math.max(...cols.keys(), 0) + 1;
  const maxRows = Math.max(...[...cols.values()].map((c) => c.length), 1);
  const colW = 240;
  const rowH = 88;
  const width = Math.max(680, colCount * colW + 80);
  const height = Math.max(220, maxRows * rowH + 60);
  const pos = new Map<string, { x: number; y: number }>();
  for (const [r, list] of cols.entries()) {
    list.forEach((n, i) => {
      pos.set(n, { x: 110 + r * colW, y: (height / (list.length + 1)) * (i + 1) });
    });
  }

  return (
    <div className="exo-attack-wrap">
      <div className="exo-attack-pills" role="group" aria-label="Attack paths">
        {paths.map((p) => (
          <button
            key={p.id}
            type="button"
            className="exo-attack-pill exo-focus"
            aria-pressed={p.id === selected?.id}
            onClick={() => setSelectedId(p.id)}
          >
            <span>{p.id}</span>
            <span>{p.hop_count} hops</span>
            <span style={{ textTransform: "uppercase" }}>{p.risk_score}</span>
          </button>
        ))}
      </div>
      <div data-viz="attack-path-map" className="exo-attack-canvas">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} style={{ display: "block", minWidth: 680 }}>
          {[...uniqEdges.values()].map((e) => {
            const a = pos.get(e.from);
            const b = pos.get(e.to);
            if (!a || !b) return null;
            const lit = activeEdges.has(`${e.from}->${e.to}`);
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const stroke = lit
              ? selected?.risk_score === "critical"
                ? "var(--signal-red-ink)"
                : "var(--signal-amber-ink)"
              : "var(--edge-stroke)";
            return (
              <g key={`${e.from}-${e.to}-${e.edge_type}`}>
                <path
                  d={`M ${a.x + 18} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x - 18} ${b.y}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={lit ? 2 : 1.2}
                />
                <rect x={mx - 38} y={my - 9} width={76} height={18} fill="var(--surface-panel)" stroke={lit ? stroke : "var(--hairline)"} />
                <text data-viz-role="tick" x={mx} y={my + 3} textAnchor="middle" fontSize={9.5}>
                  {e.edge_type}
                </text>
              </g>
            );
          })}
          {[...allNodes.entries()].map(([name, kind]) => {
            const p = pos.get(name);
            if (!p) return null;
            const lit = activeNodes.has(name);
            const fill = lit ? "var(--sev-critical-ink)" : "var(--surface-panel)";
            const stroke = lit ? "var(--sev-critical-ink)" : "var(--hairline-strong)";
            return (
              <g key={name} transform={`translate(${p.x}, ${p.y})`}>
                {kind === "user" && <circle r={14} fill={fill} stroke={stroke} strokeWidth={2} />}
                {kind === "computer" && <rect x={-14} y={-14} width={28} height={28} fill={fill} stroke={stroke} strokeWidth={2} />}
                {kind === "group" && <polygon points="0,-16 16,0 0,16 -16,0" fill={fill} stroke={stroke} strokeWidth={2} />}
                <text data-viz-role="tick" x={0} y={29} textAnchor="middle" fontSize={10}>
                  {name.split("@")[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export type ProcessNode = {
  id: string;
  label: string;
  role: "ancestor" | "triggering" | "child" | "sibling";
  cmdline?: string | null;
  startTime?: string | null;
  children?: readonly ProcessNode[];
};

export function ProcessTree({ root, initialSelectedId }: { root: ProcessNode; initialSelectedId?: string }) {
  const flat: Array<{ node: ProcessNode; depth: number; parentIndex: number | null }> = [];
  const walk = (n: ProcessNode, depth: number, parentIndex: number | null) => {
    const idx = flat.length;
    flat.push({ node: n, depth, parentIndex });
    for (const c of n.children ?? []) walk(c, depth + 1, idx);
  };
  walk(root, 0, null);

  const [selectedId, setSelectedId] = useState(initialSelectedId ?? root.id);
  const rowH = 40;
  const totalH = flat.length * rowH;

  return (
    <div data-viz="process-tree" className="exo-ptree" role="tree" aria-label="Process tree">
      <div className="exo-ptree-inner">
        <svg className="exo-ptree-rail" width={360} height={totalH} viewBox={`0 0 360 ${totalH}`}>
          {flat.map((item, i) => {
            const x = 18 + item.depth * 24;
            const y = i * rowH + rowH / 2;
            const parent = item.parentIndex !== null ? flat[item.parentIndex] : null;
            const px = parent ? 18 + parent.depth * 24 : x;
            const py = item.parentIndex !== null ? item.parentIndex * rowH + rowH / 2 : y;
            const trig = item.node.role === "triggering";
            return (
              <g key={item.node.id}>
                {parent && (
                  <path
                    d={`M ${px} ${py + 5} L ${px} ${y} L ${x - 6} ${y}`}
                    fill="none"
                    stroke="var(--hairline-strong)"
                    strokeWidth={1.5}
                  />
                )}
                <rect
                  x={x - 5}
                  y={y - 5}
                  width={10}
                  height={10}
                  fill={trig ? "var(--signal-red-ink)" : item.node.role === "ancestor" ? "var(--surface-panel)" : "var(--ink-secondary)"}
                  stroke={trig ? "var(--signal-red-ink)" : "var(--ink-primary)"}
                  strokeWidth={1.5}
                />
              </g>
            );
          })}
        </svg>
        {flat.map(({ node, depth }) => (
          <button
            key={node.id}
            type="button"
            role="treeitem"
            aria-selected={node.id === selectedId}
            data-role={node.role}
            className="exo-ptree-row exo-focus"
            style={{ paddingLeft: 36 + depth * 24 }}
            onClick={() => setSelectedId(node.id)}
          >
            <span className="exo-ptree-name">{node.label}</span>
            <span className="exo-ptree-cmd" title={node.cmdline ?? undefined}>
              {node.cmdline ? elideMiddle(node.cmdline, 78) : ""}
            </span>
            {node.startTime && <span className="exo-ptree-time">{node.startTime.slice(11, 19)}Z</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export type WorkflowNodeSpec = {
  id: string;
  kind: WorkflowNodeKind;
  title: string;
  subtitle?: string;
  x: number;
  y: number;
  status?: WorkflowNodeStatus;
  rows?: ReadonlyArray<readonly [string, string]>;
};

export type WorkflowEdgeSpec = {
  id: string;
  from: string;
  to: string;
  branch?: "true" | "false";
  travelled?: boolean;
};

export function WorkflowMap({
  nodes,
  edges,
  width = 1040,
  height = 360,
}: {
  nodes: readonly WorkflowNodeSpec[];
  edges: readonly WorkflowEdgeSpec[];
  width?: number;
  height?: number;
}) {
  const [selectedId, setSelectedId] = useState(nodes[1]?.id ?? nodes[0]?.id ?? "");
  const byId = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div data-viz="workflow-canvas" className="exo-wf-canvas">
      <div className="exo-wf-stage" style={{ minWidth: width, height }}>
        <svg className="exo-wf-edges" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {edges.map((e) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            const sy = a.y + (e.branch === "true" ? 26 : e.branch === "false" ? 54 : PORT_Y + 6);
            const sx = a.x + NODE_WIDTH;
            const tx = b.x;
            const ty = b.y + PORT_Y + 6;
            const mx = (sx + tx) / 2;
            const adj = a.id === selectedId || b.id === selectedId;
            const stroke = adj ? "var(--signal-nominal)" : e.travelled ? "var(--ink-secondary)" : "var(--edge-stroke)";
            return (
              <path
                key={e.id}
                d={`M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ty}, ${tx} ${ty}`}
                fill="none"
                stroke={stroke}
                strokeWidth={adj || e.travelled ? 1.6 : 1.25}
              />
            );
          })}
        </svg>

        {edges
          .filter((e) => e.branch)
          .map((e) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            const sy = a.y + (e.branch === "true" ? 26 : 54);
            const ty = b.y + PORT_Y + 6;
            const lx = (a.x + NODE_WIDTH + b.x) / 2;
            const ly = (sy + ty) / 2;
            return (
              <span key={`lbl-${e.id}`} className="exo-wf-branch-plate" style={{ left: lx, top: ly }}>
                {e.branch}
              </span>
            );
          })}

        {nodes.map((n) => {
          const group = NODE_GROUP[n.kind];
          const selected = n.id === selectedId;
          return (
            <button
              key={n.id}
              type="button"
              aria-selected={selected}
              data-status={n.status ?? "idle"}
              className="exo-wf-node exo-focus"
              style={{ left: n.x, top: n.y, "--exo-wf-group": GROUP_COLOR[group] } as CSSProperties}
              onClick={() => setSelectedId(n.id)}
            >
              {n.kind !== "trigger" && <span className="exo-wf-port exo-wf-port-in" aria-hidden />}
              {n.kind === "condition" ? (
                <>
                  <span className="exo-wf-port exo-wf-port-true" aria-hidden />
                  <span className="exo-wf-port exo-wf-port-false" aria-hidden />
                </>
              ) : (
                <span className="exo-wf-port exo-wf-port-out" aria-hidden />
              )}
              <div className="exo-wf-node-head">
                <span className="exo-wf-code">{NODE_CODE[n.kind]}</span>
                <div style={{ minWidth: 0 }}>
                  <div className="exo-wf-title">{n.title}</div>
                  {n.subtitle && <div className="exo-wf-sub">{n.subtitle}</div>}
                </div>
                {n.status && n.status !== "idle" && <span className="exo-wf-status">{n.status}</span>}
              </div>
              {selected && n.rows && n.rows.length > 0 && (
                <dl className="exo-wf-rows">
                  {n.rows.map(([k, v]) => (
                    <div key={k} className="exo-wf-row">
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
