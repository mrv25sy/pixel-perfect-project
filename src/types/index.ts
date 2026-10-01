import type { Database } from "@/integrations/supabase/types";

export type TableName = keyof Database["public"]["Tables"];
export type Row<T extends TableName> = Database["public"]["Tables"][T]["Row"];
export type Insert<T extends TableName> = Database["public"]["Tables"][T]["Insert"];
export type Update<T extends TableName> = Database["public"]["Tables"][T]["Update"];

export type Area = Row<"areas">;
export type Task = Row<"tasks">;
export type Project = Row<"projects">;
export type Goal = Row<"goals">;
export type Milestone = Row<"goal_milestones">;
export type Habit = Row<"habits">;
export type HabitEntry = Row<"habit_entries">;
export type Focus = Row<"daily_focus">;
export type Settings = Row<"settings">;

export const TASK_STATUSES = [
  { value: "inbox", label: "Inbox" },
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
] as const;

export const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
] as const;

export const PROJECT_STATUSES = [
  { value: "planning", label: "Planning" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
] as const;

export const FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "specific", label: "Specific days" },
] as const;

export const AREA_COLORS = [
  "blue",
  "purple",
  "pink",
  "green",
  "amber",
  "orange",
  "cyan",
  "teal",
  "slate",
] as const;
export type AreaColor = (typeof AREA_COLORS)[number];

export const DEFAULT_AREAS: { name: string; color: AreaColor }[] = [
  { name: "University", color: "purple" },
  { name: "Russian", color: "pink" },
  { name: "Software Engineering", color: "blue" },
  { name: "Fitness", color: "green" },
  { name: "Money", color: "amber" },
  { name: "Business", color: "orange" },
  { name: "Design", color: "cyan" },
  { name: "Reading", color: "teal" },
  { name: "Chess", color: "slate" },
  { name: "Personal", color: "slate" },
];

export const labelOf = (list: readonly { value: string; label: string }[], v: string) =>
  list.find((x) => x.value === v)?.label ?? v;
