import { addDays, format } from "date-fns";
import type { Area } from "@/types";
import { insertRow, insertRows, listRows } from "./db";

const d = (offset: number) => format(addDays(new Date(), offset), "yyyy-MM-dd");
const ts = (offset: number) => addDays(new Date(), offset).toISOString();

/** Inserts clearly fictional demo data, flagged with is_sample so it can be removed later. */
export async function loadSampleData() {
  const existing = await listRows("areas");
  const want = [
    { name: "Software Engineering", color: "blue" },
    { name: "University", color: "purple" },
    { name: "Russian", color: "pink" },
    { name: "Fitness", color: "green" },
    { name: "Business", color: "orange" },
    { name: "Design", color: "cyan" },
  ];
  const byName = new Map<string, Area>(existing.map((a) => [a.name, a]));
  const missing = want.filter((w) => !byName.has(w.name));
  const created = await insertRows(
    "areas",
    missing.map((m, i) => ({ ...m, position: existing.length + i, is_sample: true })),
  );
  created.forEach((a) => byName.set(a.name, a));
  const A = (n: string) => byName.get(n)?.id ?? null;

  const goal = await insertRow("goals", {
    title: "Ship portfolio site (demo)",
    area_id: A("Design"),
    target: 1,
    current_value: 0,
    unit: "site",
    deadline: d(45),
    is_sample: true,
  });
  const goal2 = await insertRow("goals", {
    title: "Reach B1 Russian (demo)",
    area_id: A("Russian"),
    target: 60,
    current_value: 22,
    unit: "hours",
    deadline: d(120),
    is_sample: true,
  });
  await insertRows("goal_milestones", [
    { goal_id: goal.id, title: "Pick a visual direction", done: true, completed_at: ts(-6), position: 0, is_sample: true },
    { goal_id: goal.id, title: "Build case study pages", position: 1, is_sample: true },
    { goal_id: goal.id, title: "Launch & share", position: 2, is_sample: true },
    { goal_id: goal2.id, title: "Finish grammar course unit 3", done: true, completed_at: ts(-10), position: 0, is_sample: true },
    { goal_id: goal2.id, title: "Hold a 10-minute conversation", position: 1, is_sample: true },
  ]);

  const project = await insertRow("projects", {
    name: "Portfolio v1 (demo)",
    status: "active",
    deadline: d(30),
    goal_id: goal.id,
    area_id: A("Design"),
    is_sample: true,
  });
  const shop = await insertRow("projects", {
    name: "Autumn T-shirt drop (demo)",
    status: "planning",
    deadline: d(21),
    area_id: A("Business"),
    is_sample: true,
  });

  const t = (
    title: string,
    area: string,
    status: string,
    priority: string,
    due: number | null,
    extra: Record<string, unknown> = {},
  ) => ({
    title,
    area_id: A(area),
    status,
    priority,
    due_date: due === null ? null : d(due),
    is_sample: true,
    ...extra,
  });

  await insertRows("tasks", [
    t("Draft case study: Mock Coffee Co.", "Design", "in_progress", "high", 0, { project_id: project.id, estimated_minutes: 90 }),
    t("Set up project repo and deploy", "Software Engineering", "completed", "medium", -2, { project_id: project.id, completed_at: ts(-2) }),
    t("Choose typography pairing", "Design", "completed", "low", -4, { project_id: project.id, completed_at: ts(-4) }),
    t("Algorithms problem set 4", "University", "planned", "critical", 0, { estimated_minutes: 120 }),
    t("Read lecture notes: databases", "University", "completed", "medium", -1, { completed_at: ts(-1) }),
    t("Review 30 Anki cards", "Russian", "planned", "medium", 0, { estimated_minutes: 20 }),
    t("Order blank tees from supplier", "Business", "planned", "high", 2, { project_id: shop.id }),
    t("Sketch 3 print designs", "Business", "inbox", "medium", 5, { project_id: shop.id }),
    t("Refactor auth module", "Software Engineering", "completed", "medium", -3, { completed_at: ts(-3) }),
    t("Write unit tests for parser", "Software Engineering", "completed", "low", -5, { completed_at: ts(-5) }),
    t("Grocery budget review", "Business", "inbox", "low", null),
  ]);

  const habits = await insertRows("habits", [
    { name: "Coding", target: 2, unit: "hours", frequency: "daily", area_id: A("Software Engineering"), is_sample: true },
    { name: "Russian practice", target: 45, unit: "minutes", frequency: "daily", area_id: A("Russian"), goal_id: goal2.id, is_sample: true },
    { name: "Workout", target: 1, unit: "workout", frequency: "specific", days: [1, 3, 5], area_id: A("Fitness"), is_sample: true },
    { name: "Reading", target: 20, unit: "pages", frequency: "daily", is_sample: true },
  ]);

  // Deterministic pseudo-random history for the last 70 days.
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const entries: { habit_id: string; date: string; value: number; is_sample: boolean }[] = [];
  for (let i = 70; i >= 1; i--) {
    const day = addDays(new Date(), -i);
    for (const h of habits) {
      if (h.frequency === "specific" && !h.days.includes(day.getDay())) continue;
      const r = rnd();
      if (r < 0.2) continue;
      const value = r > 0.45 ? Number(h.target) : Math.round(Number(h.target) * r * 10) / 10;
      entries.push({ habit_id: h.id, date: format(day, "yyyy-MM-dd"), value, is_sample: true });
    }
  }
  await insertRows("habit_entries", entries);

  await insertRows("daily_focus", [
    { date: d(0), title: "Finish algorithms problem set", position: 0, is_sample: true },
    { date: d(0), title: "Draft first case study", position: 1, is_sample: true },
  ]);
}
