/** Canonical workflow canvas node kinds, two-letter codes, shelves, and geometry. */

export const NODE_KIND_ORDER = [
  "trigger",
  "agent",
  "review",
  "tool",
  "python",
  "action",
  "sub_workflow",
  "condition",
  "transform",
  "loop",
  "approval",
] as const;
export type WorkflowNodeKind = (typeof NODE_KIND_ORDER)[number];

export const NODE_CODE: Record<WorkflowNodeKind, string> = {
  trigger: "TR",
  agent: "AG",
  review: "RV",
  approval: "AP",
  tool: "TL",
  python: "PY",
  action: "AC",
  sub_workflow: "SW",
  loop: "LP",
  condition: "IF",
  transform: "TX",
};

export type WorkflowNodeGroup = "start" | "think" | "act" | "shape";

export const NODE_GROUP: Record<WorkflowNodeKind, WorkflowNodeGroup> = {
  trigger: "start",
  agent: "think",
  review: "think",
  approval: "think",
  tool: "act",
  python: "act",
  action: "act",
  sub_workflow: "act",
  loop: "shape",
  condition: "shape",
  transform: "shape",
};

export const GROUP_ORDER: readonly WorkflowNodeGroup[] = ["start", "think", "act", "shape"];

export const GROUP_LABEL: Record<WorkflowNodeGroup, string> = {
  start: "Start",
  think: "Think",
  act: "Act",
  shape: "Shape",
};

/** One SPECTRUM hue per group: categorical identity only, never outcome or severity. */
export const GROUP_COLOR: Record<WorkflowNodeGroup, string> = {
  start: "var(--viz-5)",
  think: "var(--viz-1)",
  act: "var(--viz-6)",
  shape: "var(--viz-2)",
};

export const NODE_WIDTH = 240;
export const NODE_HEIGHT = 72;
export const PORT_Y = 29;
export const PORT_SIZE = 12;

export type WorkflowNodeStatus = "idle" | "running" | "succeeded" | "failed" | "skipped" | "waiting";
