import {
  Activity,
  ClipboardCheck,
  ListTodo,
  MessageSquare,
  SquarePen,
} from "lucide-react";
import * as React from "react";

import type { SectionKey } from "./sections";

export type PhaseGroup = {
  id: string;
  label: string;
  icon: React.ReactNode;
  sections: SectionKey[];
};

export const phaseGroups: PhaseGroup[] = [
  {
    id: "setup",
    label: "Setup",
    icon: React.createElement(ListTodo),
    sections: ["task", "custom-fields"],
  },
  {
    id: "prompt",
    label: "Prompt",
    icon: React.createElement(MessageSquare),
    sections: ["prompt"],
  },
  {
    id: "run",
    label: "Run",
    icon: React.createElement(Activity),
    sections: ["playground", "trajectory"],
  },
  {
    id: "grade",
    label: "Grade",
    icon: React.createElement(ClipboardCheck),
    sections: ["golden-response", "rubric"],
  },
  {
    id: "review",
    label: "Review",
    icon: React.createElement(SquarePen),
    sections: ["review", "history", "grades"],
  },
];
