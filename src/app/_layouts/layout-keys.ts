export type LayoutKey =
  | "baseline"
  | "outline"
  | "outline-grouped"
  | "horizontal"
  | "horizontal-grouped"
  | "split"
  | "ide"
  | "wizard";

export const layoutOptions: {
  key: LayoutKey;
  letter: string;
  label: string;
  description: string;
}[] = [
  {
    key: "baseline",
    letter: "A",
    label: "Current Design",
    description: "Single column, collapsible stack",
  },
  {
    key: "outline",
    letter: "B",
    label: "Vertical Tabs",
    description: "Vertical tab rail, one section at a time",
  },
  {
    key: "outline-grouped",
    letter: "C",
    label: "Vertical Tabs (Grouped)",
    description: "Vertical tab rail, phase-grouped sections",
  },
  {
    key: "horizontal",
    letter: "D",
    label: "Horizontal Tabs",
    description: "Horizontal tab bar, one section at a time",
  },
  {
    key: "horizontal-grouped",
    letter: "E",
    label: "Horizontal Tabs (Grouped)",
    description: "Horizontal tab bar, phase-grouped sections",
  },
  {
    key: "split",
    letter: "F",
    label: "Two Columns",
    description: "Pinned context, focused authoring",
  },
  {
    key: "ide",
    letter: "G",
    label: "Three Columns",
    description: "Nav · work · pinned reference",
  },
  {
    key: "wizard",
    letter: "H",
    label: "Wizard",
    description: "Setup → Prompt → Run → Grade → Review",
  },
];
