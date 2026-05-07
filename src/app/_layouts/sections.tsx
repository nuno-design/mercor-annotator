"use client";

import {
  Activity,
  BarChart3,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  History,
  Inbox,
  ListTodo,
  MessageSquare,
  Paperclip,
  Play,
  Plus,
  Save,
  Settings2,
  Sparkles,
  SquarePen,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type SectionKey =
  | "task"
  | "custom-fields"
  | "prompt"
  | "playground"
  | "trajectory"
  | "golden-response"
  | "rubric"
  | "history"
  | "review"
  | "grades";

export type SectionDef = {
  key: SectionKey;
  title: string;
  icon: React.ReactNode;
  body: React.ReactNode;
  info?: React.ReactNode;
  actions?: React.ReactNode;
  defaultOpen?: boolean;
};

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium">{label}</label>
      {children}
    </div>
  );
}

function EmptyState({
  icon,
  children,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: 0.04 }}
      className="flex h-full min-h-[240px] flex-1 flex-col items-center justify-center gap-1.5 text-center"
    >
      <motion.div
        className="text-muted-foreground [&>svg]:size-4"
        whileHover={{ y: -2, rotate: -3 }}
        transition={{ type: "spring", stiffness: 400, damping: 14 }}
      >
        {icon ?? <Inbox />}
      </motion.div>
      <p className="text-xs text-muted-foreground">{children}</p>
    </motion.div>
  );
}

function TaskBody() {
  return (
    <div className="flex flex-col gap-4">
      <Field label="Task Name">
        <Input placeholder="Enter task name..." />
      </Field>
      <Field label="Notes">
        <Textarea
          placeholder="Internal notes about this task..."
          className="min-h-20"
        />
      </Field>
    </div>
  );
}

function CustomFieldsBody() {
  return (
    <EmptyState icon={<Settings2 />}>
      No fields configured. Select fields in the module config.
    </EmptyState>
  );
}

function PromptBody() {
  return (
    <div className="flex flex-col gap-3">
      <Button variant="outline" size="sm" className="self-start">
        <Plus />
        Add System Prompt
      </Button>
      <div className="flex flex-col gap-2">
        <Badge variant="outline" className="self-start bg-background">
          <User className="size-3" />
          User
        </Badge>
        <div>
          <Textarea
            placeholder="Enter user message..."
            className="min-h-16 rounded-b-none border-b-0"
          />
          <div className="flex items-center gap-1.5 rounded-b-md border border-t bg-background px-3 py-3 text-xs text-muted-foreground">
            <Paperclip className="size-3.5" />
            Upload to context
          </div>
        </div>
      </div>
      <Button variant="outline" size="sm" className="self-start">
        <Plus />
        Add Assistant Message
      </Button>
    </div>
  );
}

function PlaygroundBody() {
  return (
    <Badge variant="outline" className="bg-background">
      idle
    </Badge>
  );
}

function TrajectoryBody() {
  return <EmptyState icon={<Activity />}>No trajectories available.</EmptyState>;
}

function GoldenResponseBody() {
  return (
    <EmptyState icon={<Sparkles />}>
      No golden response yet. Add one to define the expected output for this
      task.
    </EmptyState>
  );
}

function GoldenResponseActions() {
  return (
    <Button variant="outline" size="sm">
      <Plus />
      Add Golden Response
    </Button>
  );
}

function RubricBody() {
  return <EmptyState icon={<ClipboardCheck />}>No rubric items yet.</EmptyState>;
}

function RubricActions() {
  return (
    <>
      <Button variant="outline" size="sm">
        <FileSpreadsheet />
        Google Sheets
      </Button>
      <Button variant="outline" size="sm">
        <ExternalLink />
        Open in New Tab
      </Button>
      <Button variant="outline" size="sm">
        <Plus />
        Add Rubric Item
      </Button>
    </>
  );
}

function HistoryBody() {
  return <EmptyState icon={<History />}>No history yet.</EmptyState>;
}

function ReviewBody() {
  return (
    <Field label="Feedback">
      <Textarea className="min-h-20" />
    </Field>
  );
}

function ReviewActions() {
  return (
    <Button variant="outline" size="sm" disabled>
      <Save />
      Save
    </Button>
  );
}

function GradesBody() {
  return (
    <EmptyState icon={<BarChart3 />}>
      No trajectories available. Run a trajectory to see grades.
    </EmptyState>
  );
}

export const sections: SectionDef[] = [
  { key: "task", title: "Task", icon: <ListTodo />, body: <TaskBody /> },
  {
    key: "custom-fields",
    title: "Custom Fields",
    icon: <Settings2 />,
    body: <CustomFieldsBody />,
  },
  {
    key: "prompt",
    title: "Prompt",
    icon: <MessageSquare />,
    body: <PromptBody />,
  },
  {
    key: "playground",
    title: "Playground",
    icon: <Play />,
    body: <PlaygroundBody />,
  },
  {
    key: "trajectory",
    title: "Trajectory",
    icon: <Activity />,
    body: <TrajectoryBody />,
  },
  {
    key: "golden-response",
    title: "Golden Response",
    icon: <Sparkles />,
    info: "Expected outputs that the agent should produce for this task.",
    body: <GoldenResponseBody />,
    actions: <GoldenResponseActions />,
  },
  {
    key: "rubric",
    title: "Rubric",
    icon: <ClipboardCheck />,
    info: "Criteria used to evaluate trajectory success for this task.",
    body: <RubricBody />,
    actions: <RubricActions />,
  },
  {
    key: "history",
    title: "History",
    icon: <History />,
    body: <HistoryBody />,
    defaultOpen: false,
  },
  {
    key: "review",
    title: "Review",
    icon: <SquarePen />,
    body: <ReviewBody />,
    actions: <ReviewActions />,
  },
  {
    key: "grades",
    title: "Grades",
    icon: <BarChart3 />,
    body: <GradesBody />,
  },
];

export const sectionsByKey = Object.fromEntries(
  sections.map((s) => [s.key, s] as const)
) as Record<SectionKey, SectionDef>;
