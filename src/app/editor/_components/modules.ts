import {
  ArrowRightLeft,
  AudioLines,
  BadgeCheck,
  BarChart3,
  Bookmark,
  BookMarked,
  BookOpenCheck,
  BookText,
  Bot,
  ChevronsRight,
  Code2,
  FileSearch,
  FileType,
  FlaskConical,
  Footprints,
  Gamepad2,
  Gavel,
  GitCompare,
  Highlighter,
  History,
  Image as ImageIcon,
  ImagePlus,
  Info,
  ListChecks,
  ListPlus,
  type LucideIcon,
  MessageCircle,
  MessageSquare,
  MessagesSquare,
  Paperclip,
  PlayCircle,
  Route,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SquareDashed,
  SquareStack,
  Star,
  Tags,
  Timer,
  Workflow,
} from "lucide-react";

export type ModuleKind = "display" | "input" | "navigation" | "grading";

export type ModuleDef = {
  id: string;
  name: string;
  kind: ModuleKind;
  description: string;
  icon: LucideIcon;
};

export const kindIconColor: Record<ModuleKind, string> = {
  display: "text-sky-500",
  input: "text-emerald-500",
  navigation: "text-amber-500",
  grading: "text-violet-500",
};

export const paletteModules: ModuleDef[] = [
  {
    id: "rubric-display",
    name: "Rubric Display",
    kind: "display",
    icon: ListChecks,
    description:
      "Displays rubric/evaluation items and outputs verifier IDs for downstream modules.",
  },
  {
    id: "task-history",
    name: "Task History",
    kind: "display",
    icon: History,
    description:
      "Chronological list of task events, transitions, and updates.",
  },
  {
    id: "trajectory-display",
    name: "Trajectory Display",
    kind: "display",
    icon: Route,
    description:
      "Renders trajectory response cards with per-trajectory annotations; supports locked, side-by-side, and tabbed layouts.",
  },
  {
    id: "instructions-card",
    name: "Instructions Card",
    kind: "display",
    icon: BookText,
    description:
      "Static markdown instructions or guidance. Displayed as a read-only card.",
  },
  {
    id: "playground",
    name: "Playground",
    kind: "display",
    icon: FlaskConical,
    description: "An ad-hoc sandbox used for experimentation.",
  },
  {
    id: "media-display",
    name: "Media Display",
    kind: "display",
    icon: ImageIcon,
    description:
      "Render image, audio, video, or embed content from an admin-uploaded source or a task tool.",
  },
  {
    id: "submission-detail",
    name: "Submission Detail (Full Page)",
    kind: "display",
    icon: FileSearch,
    description:
      "Full-page submission detail viewer (turn, feedback, grading). Activated for the submission/audit (QC) auto panel.",
  },
  {
    id: "timer",
    name: "Timer",
    kind: "display",
    icon: Timer,
    description:
      "Non-blocking countdown timer that reports the time spent actively on the task.",
  },
  {
    id: "user-sim-playground",
    name: "User Sim Playground",
    kind: "display",
    icon: MessagesSquare,
    description:
      "Free-form chat playground for testing user simulation scenarios.",
  },
  {
    id: "tool-call-trace",
    name: "Tool Call Trace",
    kind: "display",
    icon: Workflow,
    description:
      "Expandable tree of tool calls, arguments, and responses for an agent trajectory.",
  },
  {
    id: "code-diff-viewer",
    name: "Code Diff Viewer",
    kind: "display",
    icon: GitCompare,
    description:
      "Side-by-side or unified diff viewer with syntax highlighting for code submissions.",
  },
  {
    id: "citation-list",
    name: "Citation List",
    kind: "display",
    icon: BookMarked,
    description:
      "Numbered list of citations with source previews, hover anchors, and link-out targets.",
  },
  {
    id: "reference-answer",
    name: "Reference Answer",
    kind: "display",
    icon: BookOpenCheck,
    description:
      "Read-only canonical answer pulled from the gold dataset for side-by-side comparison.",
  },
  {
    id: "conversation-replay",
    name: "Conversation Replay",
    kind: "display",
    icon: PlayCircle,
    description:
      "Steppable timeline replay of a multi-turn conversation with token-level highlighting.",
  },
  {
    id: "stats-panel",
    name: "Stats Panel",
    kind: "display",
    icon: BarChart3,
    description:
      "Compact metrics panel showing turn count, latency, token spend, and tool-use counts.",
  },
  {
    id: "markdown-preview",
    name: "Markdown Preview",
    kind: "display",
    icon: FileType,
    description:
      "Rendered markdown view with code highlighting, tables, math, and embedded media.",
  },

  {
    id: "custom-fields",
    name: "Custom Fields",
    kind: "input",
    icon: ListPlus,
    description:
      "Displays and optionally edits task-extension fields with role-based access control.",
  },
  {
    id: "prompt-editor",
    name: "Prompt Editor",
    kind: "input",
    icon: MessageSquare,
    description:
      "Multi-turn conversational editor for task prompt messages with media upload tool support.",
  },
  {
    id: "golden-response",
    name: "Golden Response",
    kind: "input",
    icon: Sparkles,
    description:
      "Displays and edits golden responses for a task with role-based editability.",
  },
  {
    id: "task-information",
    name: "Task Information",
    kind: "input",
    icon: Info,
    description:
      "Displays task and SQS metadata (task name, notes, and tags).",
  },
  {
    id: "review-feedback-card",
    name: "Review Feedback Card",
    kind: "input",
    icon: Star,
    description:
      "Review feedback form with subscores, validation, and role-based editability.",
  },
  {
    id: "task-files",
    name: "Task Files",
    kind: "input",
    icon: Paperclip,
    description: "Input files (file attachment) file/upload picker.",
  },
  {
    id: "media-input",
    name: "Media Input",
    kind: "input",
    icon: ImagePlus,
    description:
      "Annotation tooling for uploaded images, audio, video, and screen captures.",
  },
  {
    id: "game-capture-annotation",
    name: "Game Capture Annotation",
    kind: "input",
    icon: Gamepad2,
    description:
      "Video + input-log review in your team workshop for gameplay capture sessions.",
  },
  {
    id: "tag-picker",
    name: "Tag Picker",
    kind: "input",
    icon: Tags,
    description:
      "Multi-select tag input backed by a controlled vocabulary with free-form fallback.",
  },
  {
    id: "score-slider",
    name: "Score Slider",
    kind: "input",
    icon: SlidersHorizontal,
    description:
      "Numeric or Likert-scale slider for subscores with optional rationale field.",
  },
  {
    id: "span-highlighter",
    name: "Span Highlighter",
    kind: "input",
    icon: Highlighter,
    description:
      "Highlight character spans in text and attach labels, severities, or notes.",
  },
  {
    id: "bounding-box",
    name: "Bounding Box",
    kind: "input",
    icon: SquareDashed,
    description:
      "Draw, label, and edit bounding boxes on images with category and confidence inputs.",
  },
  {
    id: "audio-transcript-editor",
    name: "Audio Transcript Editor",
    kind: "input",
    icon: AudioLines,
    description:
      "Word-aligned transcript editor with playback scrubbing and speaker assignment.",
  },
  {
    id: "code-editor",
    name: "Code Editor",
    kind: "input",
    icon: Code2,
    description:
      "Monaco-based editor with language detection, lint surface, and run-tests action.",
  },

  {
    id: "transitions-card",
    name: "Transitions Card",
    kind: "navigation",
    icon: ArrowRightLeft,
    description:
      "Task-status transitions with role-based field validation and rule-based visibility.",
  },
  {
    id: "step-indicator",
    name: "Step Indicator",
    kind: "navigation",
    icon: Footprints,
    description:
      "Multi-step progress header for wizard layouts with completion and error states.",
  },
  {
    id: "tab-group",
    name: "Tab Group",
    kind: "navigation",
    icon: SquareStack,
    description:
      "Container that swaps between child modules using a tab strip; supports keyboard nav.",
  },
  {
    id: "queue-navigator",
    name: "Queue Navigator",
    kind: "navigation",
    icon: ChevronsRight,
    description:
      "Prev/next controls with queue position and skip-with-reason for batch annotation.",
  },
  {
    id: "section-anchor",
    name: "Section Anchor",
    kind: "navigation",
    icon: Bookmark,
    description:
      "Sticky section header that registers an anchor in the page-level table of contents.",
  },

  {
    id: "grading",
    name: "Grading",
    kind: "grading",
    icon: Gavel,
    description:
      "Displays QC and judge actions for subsystems with rule-based editability.",
  },
  {
    id: "qc-audit",
    name: "QC Audit",
    kind: "grading",
    icon: ShieldCheck,
    description:
      "Quality-control audit card with manual grading, AutoQC scores, and audit history.",
  },
  {
    id: "auto-qc-score",
    name: "Auto-QC Score",
    kind: "grading",
    icon: Bot,
    description:
      "Read-only model-generated QC score with feature breakdown and confidence interval.",
  },
  {
    id: "verifier-output",
    name: "Verifier Output",
    kind: "grading",
    icon: BadgeCheck,
    description:
      "Pass/fail output of a programmatic verifier with logs and the failing assertion.",
  },
  {
    id: "reviewer-notes",
    name: "Reviewer Notes",
    kind: "grading",
    icon: MessageCircle,
    description:
      "Threaded notes between reviewers with mention support and audit-only visibility.",
  },
];

export const modulesById: Record<string, ModuleDef> = Object.fromEntries(
  paletteModules.map((m) => [m.id, m])
);

export const initialPlacedModuleIds: string[] = [
  "instructions-card",
  "trajectory-display",
  "task-history",
  "stats-panel",
  "media-display",
  "task-information",
  "prompt-editor",
  "custom-fields",
  "transitions-card",
  "step-indicator",
  "queue-navigator",
  "grading",
  "qc-audit",
];

export const kindLabel: Record<ModuleKind, string> = {
  display: "DISPLAY",
  input: "INPUT",
  navigation: "NAVIGATION",
  grading: "GRADING",
};
