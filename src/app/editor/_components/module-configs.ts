import { type ModuleKind } from "./modules";

type FieldBase = { key: string; label: string; info?: string };

export type FieldDef =
  | (FieldBase & {
      type: "text";
      placeholder?: string;
      mono?: boolean;
      defaultValue?: string;
    })
  | (FieldBase & {
      type: "textarea";
      placeholder?: string;
      rows?: number;
      defaultValue?: string;
    })
  | (FieldBase & {
      type: "select";
      options: { value: string; label: string }[];
      defaultValue?: string;
    })
  | (FieldBase & {
      type: "toggle";
      description?: string;
      defaultValue?: boolean;
    })
  | (FieldBase & {
      type: "number";
      placeholder?: string;
      min?: number;
      max?: number;
      step?: number;
      suffix?: string;
      defaultValue?: number;
    });

export type ConfigSection = {
  label?: string;
  fields: FieldDef[];
};

const VISIBILITY_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "annotator", label: "Annotators only" },
  { value: "qc", label: "QC reviewers only" },
  { value: "reviewer", label: "Reviewers + QC" },
  { value: "admin", label: "Admins only" },
];

const general = (defaultTitle: string, defaultSlug: string): ConfigSection => ({
  label: "General",
  fields: [
    { type: "text", key: "title", label: "Title", placeholder: defaultTitle },
    {
      type: "select",
      key: "visibility",
      label: "Visibility",
      options: VISIBILITY_OPTIONS,
      defaultValue: "all",
    },
    {
      type: "toggle",
      key: "required",
      label: "Required",
      description: "Block submission until this module is completed",
      defaultValue: false,
      info: "Required modules surface a validation error and prevent the submit transition until satisfied.",
    },
    {
      type: "text",
      key: "slug",
      label: "Slug",
      placeholder: defaultSlug,
      mono: true,
    },
  ],
});

const moduleConfigs: Record<string, ConfigSection[]> = {
  // ── Display ────────────────────────────────────────────────────────────
  "rubric-display": [
    general("Rubric Display", "rubric-display"),
    {
      label: "Source",
      fields: [
        {
          type: "text",
          key: "datasetId",
          label: "Dataset ID",
          placeholder: "ds_xxx",
          mono: true,
        },
        {
          type: "text",
          key: "rubricVersion",
          label: "Rubric version",
          placeholder: "v3.2 · pinned",
        },
        {
          type: "toggle",
          key: "exposeVerifierIds",
          label: "Expose verifier IDs",
          description:
            "Make verifier IDs available to downstream modules (Verifier Output, Auto-QC).",
          defaultValue: true,
        },
      ],
    },
    {
      label: "Display",
      fields: [
        {
          type: "select",
          key: "density",
          label: "Density",
          options: [
            { value: "compact", label: "Compact" },
            { value: "comfortable", label: "Comfortable" },
            { value: "spacious", label: "Spacious" },
          ],
          defaultValue: "comfortable",
        },
        {
          type: "toggle",
          key: "showSeverity",
          label: "Show severity badges",
          defaultValue: true,
        },
      ],
    },
  ],

  "task-history": [
    general("Task History", "task-history"),
    {
      label: "Filters",
      fields: [
        {
          type: "number",
          key: "maxEvents",
          label: "Max events",
          min: 5,
          max: 500,
          step: 5,
          defaultValue: 50,
        },
        {
          type: "select",
          key: "groupBy",
          label: "Group by",
          options: [
            { value: "none", label: "No grouping" },
            { value: "day", label: "Day" },
            { value: "actor", label: "Actor" },
            { value: "kind", label: "Event kind" },
          ],
          defaultValue: "day",
        },
        {
          type: "toggle",
          key: "showSystem",
          label: "Include system events",
          description: "Auto-grading, queue moves, automated retries.",
          defaultValue: false,
        },
      ],
    },
  ],

  "trajectory-display": [
    general("Trajectory Display", "trajectory-display"),
    {
      label: "Layout",
      fields: [
        {
          type: "select",
          key: "layout",
          label: "Layout",
          options: [
            { value: "locked", label: "Locked (one at a time)" },
            { value: "side-by-side", label: "Side by side" },
            { value: "tabs", label: "Tabs" },
          ],
          defaultValue: "tabs",
        },
        {
          type: "number",
          key: "maxTrajectories",
          label: "Max trajectories",
          min: 1,
          max: 16,
          step: 1,
          defaultValue: 4,
        },
        {
          type: "toggle",
          key: "showMetadata",
          label: "Show trajectory metadata",
          description: "Model, latency, token spend on each card.",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "syncScroll",
          label: "Sync scroll across panes",
          defaultValue: false,
        },
      ],
    },
  ],

  "instructions-card": [
    general("Instructions", "instructions-card"),
    {
      label: "Content",
      fields: [
        {
          type: "textarea",
          key: "markdown",
          label: "Markdown",
          placeholder:
            "## Read carefully\n- Follow the rubric\n- Avoid hallucinations\n…",
          rows: 6,
        },
        {
          type: "toggle",
          key: "collapsible",
          label: "Collapsible",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "defaultExpanded",
          label: "Expanded by default",
          defaultValue: true,
        },
      ],
    },
  ],

  "media-display": [
    general("Media Display", "media-display"),
    {
      label: "Source",
      fields: [
        {
          type: "select",
          key: "sourceField",
          label: "Source field",
          options: [
            { value: "task.media", label: "task.media" },
            { value: "task.tool_output", label: "task.tool_output" },
            { value: "submission.attachment", label: "submission.attachment" },
            { value: "custom", label: "Custom path" },
          ],
          defaultValue: "task.media",
        },
        {
          type: "select",
          key: "aspect",
          label: "Aspect ratio",
          options: [
            { value: "auto", label: "Auto" },
            { value: "16/9", label: "16 : 9" },
            { value: "4/3", label: "4 : 3" },
            { value: "1/1", label: "1 : 1" },
          ],
          defaultValue: "auto",
        },
      ],
    },
    {
      label: "Behavior",
      fields: [
        {
          type: "toggle",
          key: "autoplay",
          label: "Autoplay video / audio",
          defaultValue: false,
        },
        {
          type: "toggle",
          key: "controls",
          label: "Show playback controls",
          defaultValue: true,
        },
      ],
    },
  ],

  "stats-panel": [
    general("Stats", "stats-panel"),
    {
      label: "Metrics",
      fields: [
        {
          type: "toggle",
          key: "turnCount",
          label: "Turn count",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "latency",
          label: "Latency (p50 / p95)",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "tokenSpend",
          label: "Token spend",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "toolUse",
          label: "Tool-use count",
          defaultValue: false,
        },
      ],
    },
  ],

  timer: [
    general("Timer", "timer"),
    {
      label: "Behavior",
      fields: [
        {
          type: "number",
          key: "idleThreshold",
          label: "Idle threshold",
          min: 5,
          max: 300,
          step: 5,
          suffix: "s",
          defaultValue: 30,
        },
        {
          type: "toggle",
          key: "pauseOnBlur",
          label: "Pause when tab is hidden",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "showInHeader",
          label: "Pin to header",
          defaultValue: false,
        },
      ],
    },
  ],

  "tool-call-trace": [
    general("Tool Call Trace", "tool-call-trace"),
    {
      label: "Display",
      fields: [
        {
          type: "number",
          key: "defaultDepth",
          label: "Default expand depth",
          min: 0,
          max: 5,
          step: 1,
          defaultValue: 1,
        },
        {
          type: "toggle",
          key: "showArgs",
          label: "Show call arguments",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "highlightSyntax",
          label: "Syntax highlighting",
          defaultValue: true,
        },
      ],
    },
  ],

  "code-diff-viewer": [
    general("Code Diff", "code-diff-viewer"),
    {
      label: "Layout",
      fields: [
        {
          type: "select",
          key: "view",
          label: "View",
          options: [
            { value: "split", label: "Split (side by side)" },
            { value: "unified", label: "Unified" },
          ],
          defaultValue: "split",
        },
        {
          type: "toggle",
          key: "lineNumbers",
          label: "Show line numbers",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "wrapLines",
          label: "Wrap long lines",
          defaultValue: false,
        },
      ],
    },
  ],

  // ── Input ──────────────────────────────────────────────────────────────
  "task-information": [
    general("Task Information", "task-information"),
    {
      label: "Fields",
      fields: [
        {
          type: "toggle",
          key: "showName",
          label: "Show task name",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "showNotes",
          label: "Show internal notes",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "showTags",
          label: "Show tags",
          defaultValue: true,
        },
        {
          type: "select",
          key: "editableBy",
          label: "Editable by",
          options: VISIBILITY_OPTIONS,
          defaultValue: "qc",
        },
      ],
    },
  ],

  "prompt-editor": [
    general("Prompt Editor", "prompt-editor"),
    {
      label: "Roles",
      fields: [
        {
          type: "toggle",
          key: "allowSystem",
          label: "Allow system messages",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "allowAssistant",
          label: "Allow assistant messages",
          defaultValue: true,
        },
        {
          type: "number",
          key: "maxTurns",
          label: "Max turns",
          min: 1,
          max: 64,
          step: 1,
          defaultValue: 16,
        },
      ],
    },
    {
      label: "Tools",
      fields: [
        {
          type: "toggle",
          key: "allowUploads",
          label: "Allow media uploads",
          description: "Image, audio, file attachments inside messages.",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "markdown",
          label: "Render markdown in preview",
          defaultValue: true,
        },
      ],
    },
  ],

  "custom-fields": [
    general("Custom Fields", "custom-fields"),
    {
      label: "Schema",
      fields: [
        {
          type: "text",
          key: "schemaRef",
          label: "Schema source",
          placeholder: "task.extension_schema",
          mono: true,
        },
        {
          type: "select",
          key: "editableBy",
          label: "Editable by",
          options: VISIBILITY_OPTIONS,
          defaultValue: "annotator",
        },
        {
          type: "toggle",
          key: "showEmpty",
          label: "Show fields with no value",
          defaultValue: false,
        },
      ],
    },
  ],

  "golden-response": [
    general("Golden Response", "golden-response"),
    {
      label: "Authoring",
      fields: [
        {
          type: "select",
          key: "format",
          label: "Format",
          options: [
            { value: "markdown", label: "Markdown" },
            { value: "plain", label: "Plain text" },
            { value: "code", label: "Code" },
          ],
          defaultValue: "markdown",
        },
        {
          type: "number",
          key: "maxLength",
          label: "Max length",
          min: 100,
          max: 50000,
          step: 100,
          suffix: "chars",
          defaultValue: 4000,
        },
        {
          type: "select",
          key: "editableBy",
          label: "Editable by",
          options: VISIBILITY_OPTIONS,
          defaultValue: "reviewer",
        },
      ],
    },
  ],

  "score-slider": [
    general("Score Slider", "score-slider"),
    {
      label: "Range",
      fields: [
        {
          type: "number",
          key: "min",
          label: "Min",
          step: 1,
          defaultValue: 0,
        },
        {
          type: "number",
          key: "max",
          label: "Max",
          step: 1,
          defaultValue: 5,
        },
        {
          type: "number",
          key: "step",
          label: "Step",
          step: 0.1,
          defaultValue: 1,
        },
      ],
    },
    {
      label: "Behavior",
      fields: [
        {
          type: "toggle",
          key: "requireRationale",
          label: "Require rationale",
          description: "Force a free-text justification for the score.",
          defaultValue: false,
        },
      ],
    },
  ],

  "tag-picker": [
    general("Tag Picker", "tag-picker"),
    {
      label: "Vocabulary",
      fields: [
        {
          type: "text",
          key: "vocabularyRef",
          label: "Source",
          placeholder: "tags.controlled_vocab",
          mono: true,
        },
        {
          type: "toggle",
          key: "allowFreeForm",
          label: "Allow free-form tags",
          description: "Annotators can create tags outside the vocabulary.",
          defaultValue: false,
        },
        {
          type: "number",
          key: "maxTags",
          label: "Max tags",
          min: 1,
          max: 50,
          step: 1,
          defaultValue: 8,
        },
      ],
    },
  ],

  // ── Navigation ─────────────────────────────────────────────────────────
  "transitions-card": [
    general("Transitions", "transitions-card"),
    {
      label: "Workflow",
      fields: [
        {
          type: "text",
          key: "transitions",
          label: "Allowed transitions",
          placeholder: "submit, request_changes, escalate",
        },
        {
          type: "toggle",
          key: "requireReason",
          label: "Require reason on reject / escalate",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "confirm",
          label: "Confirm before transition",
          defaultValue: true,
        },
      ],
    },
  ],

  "step-indicator": [
    general("Step Indicator", "step-indicator"),
    {
      label: "Layout",
      fields: [
        {
          type: "select",
          key: "style",
          label: "Style",
          options: [
            { value: "numbered", label: "Numbered" },
            { value: "dotted", label: "Dotted" },
            { value: "labeled", label: "Labeled" },
          ],
          defaultValue: "numbered",
        },
        {
          type: "toggle",
          key: "showProgress",
          label: "Show overall progress",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "compact",
          label: "Compact",
          defaultValue: false,
        },
      ],
    },
  ],

  "queue-navigator": [
    general("Queue Navigator", "queue-navigator"),
    {
      label: "Behavior",
      fields: [
        {
          type: "toggle",
          key: "showPosition",
          label: "Show position (3 of 88)",
          defaultValue: true,
        },
        {
          type: "text",
          key: "skipReasons",
          label: "Skip reasons",
          placeholder: "out_of_scope, unclear, broken_data",
        },
        {
          type: "toggle",
          key: "confirmSkip",
          label: "Confirm before skip",
          defaultValue: true,
        },
      ],
    },
  ],

  "tab-group": [
    general("Tab Group", "tab-group"),
    {
      label: "Layout",
      fields: [
        {
          type: "select",
          key: "style",
          label: "Style",
          options: [
            { value: "underline", label: "Underline" },
            { value: "pills", label: "Pills" },
            { value: "boxed", label: "Boxed" },
          ],
          defaultValue: "underline",
        },
        {
          type: "toggle",
          key: "keyboardNav",
          label: "Keyboard navigation (← / →)",
          defaultValue: true,
        },
      ],
    },
  ],

  // ── Grading ────────────────────────────────────────────────────────────
  grading: [
    general("Grading", "grading"),
    {
      label: "Behavior",
      fields: [
        {
          type: "select",
          key: "judge",
          label: "Judge",
          options: [
            { value: "qc", label: "QC reviewer" },
            { value: "auto", label: "AutoQC" },
            { value: "panel", label: "Reviewer panel" },
          ],
          defaultValue: "qc",
        },
        {
          type: "toggle",
          key: "allowOverride",
          label: "Allow QC to override AutoQC",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "showRubric",
          label: "Inline rubric on grade",
          defaultValue: true,
        },
      ],
    },
  ],

  "qc-audit": [
    general("QC Audit", "qc-audit"),
    {
      label: "Audit",
      fields: [
        {
          type: "text",
          key: "categories",
          label: "Audit categories",
          placeholder: "factual, formatting, refusal, hallucination",
        },
        {
          type: "toggle",
          key: "showHistory",
          label: "Show prior audits",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "allowReaudit",
          label: "Allow re-audit",
          defaultValue: false,
        },
      ],
    },
  ],

  "auto-qc-score": [
    general("Auto-QC Score", "auto-qc-score"),
    {
      label: "Score",
      fields: [
        {
          type: "select",
          key: "scale",
          label: "Score scale",
          options: [
            { value: "0-1", label: "0 – 1" },
            { value: "0-100", label: "0 – 100" },
            { value: "letter", label: "Letter grade" },
          ],
          defaultValue: "0-1",
        },
        {
          type: "number",
          key: "confidenceFloor",
          label: "Hide below confidence",
          min: 0,
          max: 1,
          step: 0.05,
          defaultValue: 0.5,
        },
        {
          type: "toggle",
          key: "showBreakdown",
          label: "Show feature breakdown",
          defaultValue: true,
        },
      ],
    },
  ],

  "verifier-output": [
    general("Verifier Output", "verifier-output"),
    {
      label: "Source",
      fields: [
        {
          type: "text",
          key: "verifierRef",
          label: "Verifier ID source",
          placeholder: "rubric_display.verifier_ids",
          mono: true,
        },
        {
          type: "toggle",
          key: "showLogs",
          label: "Show stdout / stderr on fail",
          defaultValue: true,
        },
        {
          type: "select",
          key: "failMode",
          label: "On failure",
          options: [
            { value: "warn", label: "Warn" },
            { value: "block", label: "Block submission" },
          ],
          defaultValue: "warn",
        },
      ],
    },
  ],

  "reviewer-notes": [
    general("Reviewer Notes", "reviewer-notes"),
    {
      label: "Threading",
      fields: [
        {
          type: "toggle",
          key: "threading",
          label: "Allow threaded replies",
          defaultValue: true,
        },
        {
          type: "toggle",
          key: "mentions",
          label: "Enable @mentions",
          defaultValue: true,
        },
        {
          type: "select",
          key: "visibility",
          label: "Visibility",
          options: [
            { value: "audit", label: "Audit-only" },
            { value: "reviewers", label: "Reviewers + QC" },
            { value: "all", label: "Everyone (including annotator)" },
          ],
          defaultValue: "audit",
        },
      ],
    },
  ],
};

export function getModuleConfig(
  moduleId: string,
  moduleName: string,
  _kind: ModuleKind
): ConfigSection[] {
  return moduleConfigs[moduleId] ?? [general(moduleName, moduleId)];
}
