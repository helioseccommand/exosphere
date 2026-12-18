export type DiagramTemplateKey =
  | "flow_chart"
  | "timeline_horizontal"
  | "timeline_vertical"
  | "swimlanes"
  | "phase_band"
  | "matrix_grid"
  | "map_frame"
  | "two_column"
  | "dependency_graph";

export const DIAGRAM_SCAFFOLDS: ReadonlyArray<{ key: DiagramTemplateKey; name: string; description: string }> = [
  { key: "flow_chart", name: "Flow chart", description: "Start, steps, a decision, and two outcomes laid out by dependency." },
  { key: "timeline_horizontal", name: "Timeline (horizontal)", description: "Events along an axis, alternating above and below." },
  { key: "timeline_vertical", name: "Timeline (vertical)", description: "Events down an axis with a time column." },
  { key: "swimlanes", name: "Swimlanes", description: "Rows that own the shapes placed inside them." },
  { key: "phase_band", name: "Phase bands", description: "Background columns that group without capturing." },
  { key: "matrix_grid", name: "Matrix grid", description: "Labelled grid for placing items by hand." },
  { key: "map_frame", name: "Map frame", description: "Empty frame and caption for annotating a map or screenshot." },
  { key: "two_column", name: "Two-column comparison", description: "Before and after, side by side." },
  { key: "dependency_graph", name: "Dependency graph", description: "Services and stores laid out left to right by dependency." },
];

export function DiagramScaffold({
  template,
  target = "screen",
}: {
  template: DiagramTemplateKey;
  target?: "screen" | "paper";
}) {
  const bg = target === "paper" ? "#FFFDF9" : "var(--surface-panel)";
  const sunk = target === "paper" ? "#F4F2ED" : "var(--surface-raised)";
  const edge = target === "paper" ? "#DCD8D0" : "var(--hairline-strong)";
  const ink = target === "paper" ? "#1E2530" : "var(--ink-primary)";
  const quiet = target === "paper" ? "#5A626B" : "var(--ink-quiet)";
  const accent = target === "paper" ? "#2F6E8F" : "var(--signal-nominal)";

  return (
    <svg data-viz="diagram-scaffold" viewBox="0 0 320 120" width="100%" height={120} style={{ display: "block", background: bg, border: `1px solid ${edge}` }}>
      {template === "flow_chart" && (
        <>
          <rect x={16} y={44} width={60} height={32} fill={sunk} stroke={ink} />
          <rect x={102} y={44} width={60} height={32} fill={sunk} stroke={edge} />
          <polygon points="218,36 248,60 218,84 188,60" fill={sunk} stroke={accent} />
          <rect x={268} y={22} width={38} height={26} fill={sunk} stroke={edge} />
          <rect x={268} y={72} width={38} height={26} fill={sunk} stroke={edge} />
          <line x1={76} y1={60} x2={102} y2={60} stroke={ink} />
          <line x1={162} y1={60} x2={188} y2={60} stroke={ink} />
          <polyline points="248,60 258,60 258,35 268,35" fill="none" stroke={accent} />
          <polyline points="248,60 258,60 258,85 268,85" fill="none" stroke={quiet} />
        </>
      )}
      {template === "timeline_horizontal" && (
        <>
          <line x1={20} y1={60} x2={300} y2={60} stroke={ink} />
          {[50, 120, 190, 260].map((x, i) => (
            <g key={x}>
              <line x1={x} y1={60} x2={x} y2={i % 2 === 0 ? 32 : 88} stroke={edge} strokeDasharray="2 2" />
              <rect x={x - 5} y={55} width={10} height={10} fill={i === 2 ? accent : bg} stroke={ink} />
              <rect x={x - 24} y={i % 2 === 0 ? 16 : 90} width={48} height={16} fill={sunk} stroke={edge} />
            </g>
          ))}
        </>
      )}
      {template === "timeline_vertical" && (
        <>
          <line x1={86} y1={14} x2={86} y2={106} stroke={ink} />
          {[26, 60, 94].map((y, i) => (
            <g key={y}>
              <rect x={22} y={y - 7} width={48} height={14} fill={sunk} stroke={edge} />
              <rect x={81} y={y - 5} width={10} height={10} fill={i === 1 ? accent : bg} stroke={ink} />
              <rect x={106} y={y - 10} width={186} height={20} fill={sunk} stroke={edge} />
            </g>
          ))}
        </>
      )}
      {template === "swimlanes" && (
        <>
          {[12, 46, 80].map((y) => (
            <g key={y}>
              <rect x={12} y={y} width={296} height={30} fill={sunk} stroke={edge} />
              <rect x={12} y={y} width={64} height={30} fill={bg} stroke={edge} />
              <rect x={92} y={y + 7} width={54} height={16} fill={bg} stroke={ink} />
            </g>
          ))}
        </>
      )}
      {template === "phase_band" && (
        <>
          {[14, 114, 214].map((x, i) => (
            <g key={x}>
              <rect x={x} y={12} width={92} height={96} fill={sunk} stroke={edge} strokeDasharray="3 3" />
              <rect x={x + 12} y={44 + i * 8} width={68} height={24} fill={bg} stroke={ink} />
            </g>
          ))}
        </>
      )}
      {template === "matrix_grid" && (
        <>
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect key={`${r}-${c}`} x={28 + c * 68} y={16 + r * 30} width={64} height={26} fill={sunk} stroke={edge} />
            )),
          )}
        </>
      )}
      {template === "map_frame" && (
        <>
          <rect x={18} y={14} width={284} height={74} fill={sunk} stroke={edge} strokeDasharray="3 3" />
          <rect x={18} y={96} width={180} height={12} fill={sunk} stroke={edge} />
        </>
      )}
      {template === "two_column" && (
        <>
          <rect x={16} y={14} width={136} height={92} fill={sunk} stroke={edge} />
          <rect x={168} y={14} width={136} height={92} fill={sunk} stroke={accent} />
          <line x1={160} y1={14} x2={160} y2={106} stroke={edge} strokeDasharray="3 3" />
        </>
      )}
      {template === "dependency_graph" && (
        <>
          <rect x={18} y={44} width={64} height={32} fill={sunk} stroke={ink} />
          <rect x={128} y={18} width={64} height={32} fill={sunk} stroke={accent} />
          <rect x={128} y={70} width={64} height={32} fill={sunk} stroke={edge} />
          <rect x={238} y={44} width={64} height={32} fill={sunk} stroke={ink} />
          <line x1={82} y1={60} x2={128} y2={34} stroke={ink} />
          <line x1={82} y1={60} x2={128} y2={86} stroke={ink} />
          <line x1={192} y1={34} x2={238} y2={60} stroke={accent} />
          <line x1={192} y1={86} x2={238} y2={60} stroke={quiet} />
        </>
      )}
    </svg>
  );
}
