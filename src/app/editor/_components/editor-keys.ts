export type EditorKey =
  | "baseline"
  | "sectioned"
  | "two-column"
  | "ide"
  | "grid"
  | "outline";

export const editorOptions: {
  key: EditorKey;
  letter: string;
  label: string;
  description: string;
}[] = [
  {
    key: "baseline",
    letter: "A",
    label: "Single Column",
    description: "Single column, flat list of modules",
  },
  {
    key: "sectioned",
    letter: "B",
    label: "Single Column with Sections",
    description: "Single column with collapsible kind sections",
  },
  {
    key: "two-column",
    letter: "C",
    label: "Two Columns",
    description: "Side-by-side columns, each grouping sections",
  },
  {
    key: "ide",
    letter: "D",
    label: "Three Columns",
    description: "Three side-by-side columns, each grouping sections",
  },
  {
    key: "grid",
    letter: "E",
    label: "M×N Grid",
    description: "Pick rows × columns; cells are independent canvases",
  },
  {
    key: "outline",
    letter: "F",
    label: "Vertical Tabs",
    description: "Vertical tab rail, one section at a time",
  },
];
