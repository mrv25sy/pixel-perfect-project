import { addDays, differenceInCalendarDays, parseISO, startOfMonth, subDays } from "date-fns";
import type { Goal, Habit, HabitEntry, Milestone, Project, Settings, Task } from "@/types";
import { isoOfTimestamp, toISODate, todayISO, weekStartISO } from "./dates";

/* ---------- Habits ---------- */

export function entryMap(entries: HabitEntry[], habitId: string) {
  const m = new Map<string, number>();
  for (const e of entries) if (e.habit_id === habitId) m.set(e.date, Number(e.value));
  return m;
}

export const isScheduled = (h: Habit, d: Date) =>
  h.frequency === "specific" ? h.days.includes(d.getDay()) : h.frequency === "daily";

function weekSum(m: Map<string, number>, weekStart: Date) {
  let s = 0;
  for (let i = 0; i < 7; i++) s += m.get(toISODate(addDays(weekStart, i))) ?? 0;
  return s;
}

export function habitStats(h: Habit, entries: HabitEntry[]) {
  const m = entryMap(entries, h.id);
  const target = Number(h.target) || 1;
  const today = new Date();
  const todayVal = m.get(todayISO()) ?? 0;
  let current = 0;
  let longest = 0;

  if (h.frequency === "weekly") {
    const thisWeek = parseISO(weekStartISO(today));
    for (let w = 0; w < 60; w++) {
      const ws = addDays(thisWeek, -7 * w);
      const met = weekSum(m, ws) >= target;
      if (met) current++;
      else if (w === 0) continue;
      else break;
    }
    let run = 0;
    for (let w = 59; w >= 0; w--) {
      if (weekSum(m, addDays(thisWeek, -7 * w)) >= target) longest = Math.max(longest, ++run);
      else run = 0;
    }
    const monthStart = startOfMonth(today);
    let weeks = 0;
    let met = 0;
    for (let ws = parseISO(weekStartISO(monthStart)); ws <= today; ws = addDays(ws, 7)) {
      weeks++;
      if (weekSum(m, ws) >= target) met++;
    }
    return {
      current,
      longest: Math.max(longest, current),
      consistency: weeks ? Math.round((met / weeks) * 100) : 0,
      todayVal,
      weekVal: weekSum(m, thisWeek),
      target,
      doneToday: weekSum(m, thisWeek) >= target,
      scheduledToday: true,
    };
  }

  for (let i = 0; i < 400; i++) {
    const day = subDays(today, i);
    if (!isScheduled(h, day)) continue;
    const met = (m.get(toISODate(day)) ?? 0) >= target;
    if (met) current++;
    else if (i === 0) continue;
    else break;
  }
  let run = 0;
  for (let i = 399; i >= 0; i--) {
    const day = subDays(today, i);
    if (!isScheduled(h, day)) continue;
    if ((m.get(toISODate(day)) ?? 0) >= target) longest = Math.max(longest, ++run);
    else if (i !== 0) run = 0;
  }
  let scheduled = 0;
  let met = 0;
  const created = new Date(h.created_at);
  const earliest = Array.from(m.keys()).sort()[0];
  const startBound = earliest && parseISO(earliest) < created ? parseISO(earliest) : created;
  for (let day = startOfMonth(today); day <= today; day = addDays(day, 1)) {
    if (!isScheduled(h, day) || toISODate(day) < toISODate(startBound)) continue;
    scheduled++;
    if ((m.get(toISODate(day)) ?? 0) >= target) met++;
  }
  return {
    current,
    longest: Math.max(longest, current),
    consistency: scheduled ? Math.round((met / scheduled) * 100) : 0,
    todayVal,
    weekVal: weekSum(m, parseISO(weekStartISO(today))),
    target,
    doneToday: todayVal >= target,
    scheduledToday: isScheduled(h, today),
  };
}

export function heatLevel(value: number, target: number) {
  if (!value) return 0;
  const r = value / (target || 1);
  if (r >= 1) return 4;
  if (r >= 0.66) return 3;
  if (r >= 0.33) return 2;
  return 1;
}

/* ---------- Tasks ---------- */

export const isDone = (t: Task) => t.status === "completed";
export const isOpen = (t: Task) => t.status !== "completed" && t.status !== "archived";

export function todaysTasks(tasks: Task[]) {
  const today = todayISO();
  return tasks.filter(
    (t) =>
      t.status !== "archived" &&
      ((isOpen(t) && ((t.due_date && t.due_date <= today) || t.status === "in_progress")) ||
        (isDone(t) && isoOfTimestamp(t.completed_at) === today)),
  );
}

export function completedPerDay(tasks: Task[], days = 7) {
  const out: { day: string; label: string; completed: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = subDays(new Date(), i);
    const iso = toISODate(d);
    out.push({
      day: iso,
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      completed: tasks.filter((t) => isDone(t) && isoOfTimestamp(t.completed_at) === iso).length,
    });
  }
  return out;
}

/* ---------- Goals / projects ---------- */

export function projectProgress(p: Project, tasks: Task[]) {
  const ts = tasks.filter((t) => t.project_id === p.id && t.status !== "archived");
  if (!ts.length) return { pct: p.status === "completed" ? 100 : 0, done: 0, total: 0 };
  const done = ts.filter(isDone).length;
  return { pct: Math.round((done / ts.length) * 100), done, total: ts.length };
}

export function goalProgress(g: Goal, milestones: Milestone[], projects: Project[], tasks: Task[]) {
  const ms = milestones.filter((m) => m.goal_id === g.id);
  const projIds = new Set(projects.filter((p) => p.goal_id === g.id).map((p) => p.id));
  const ts = tasks.filter((t) => t.project_id && projIds.has(t.project_id) && t.status !== "archived");
  const total = ms.length + ts.length;
  if (total > 0) {
    const done = ms.filter((m) => m.done).length + ts.filter(isDone).length;
    return { pct: Math.round((done / total) * 100), done, total, basis: "items" as const };
  }
  if (g.target && Number(g.target) > 0) {
    const pct = Math.min(100, Math.round((Number(g.current_value) / Number(g.target)) * 100));
    return { pct, done: Number(g.current_value), total: Number(g.target), basis: "value" as const };
  }
  return { pct: 0, done: 0, total: 0, basis: "none" as const };
}

/* ---------- XP ---------- */

export const XP_PER_LEVEL = 100;

export function computeXP(
  s: Settings | undefined,
  data: { tasks: Task[]; habits: Habit[]; entries: HabitEntry[]; milestones: Milestone[]; projects: Project[] },
) {
  if (!s) return { xp: 0, level: 1, into: 0, toNext: XP_PER_LEVEL };
  const habitTarget = new Map(data.habits.map((h) => [h.id, Number(h.target) || 1]));
  const habitHits = data.entries.filter((e) => Number(e.value) >= (habitTarget.get(e.habit_id) ?? Infinity)).length;
  const xp =
    data.tasks.filter(isDone).length * s.xp_task +
    habitHits * s.xp_habit +
    data.milestones.filter((m) => m.done).length * s.xp_milestone +
    data.projects.filter((p) => p.status === "completed").length * s.xp_project;
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into = xp % XP_PER_LEVEL;
  return { xp, level, into, toNext: XP_PER_LEVEL - into };
}

/* ---------- Activity streak ---------- */

export function activityStreak(tasks: Task[], habits: Habit[], entries: HabitEntry[]) {
  const active = new Set<string>();
  tasks.forEach((t) => {
    const d = isDone(t) ? isoOfTimestamp(t.completed_at) : null;
    if (d) active.add(d);
  });
  const target = new Map(habits.map((h) => [h.id, Number(h.target) || 1]));
  entries.forEach((e) => {
    if (Number(e.value) >= (target.get(e.habit_id) ?? Infinity)) active.add(e.date);
  });
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const iso = toISODate(subDays(new Date(), i));
    if (active.has(iso)) streak++;
    else if (i === 0) continue;
    else break;
  }
  return streak;
}

/* ---------- Insights (neutral, factual) ---------- */

export function buildInsights(data: {
  tasks: Task[];
  habits: Habit[];
  entries: HabitEntry[];
  goals: Goal[];
  areaName: (id: string | null) => string | undefined;
}) {
  const out: string[] = [];
  const today = new Date();
  const weekStart = weekStartISO(today);
  const todayStr = todayISO();
  const weekEnd = toISODate(addDays(parseISO(weekStart), 6));

  const planned = data.tasks.filter((t) => t.due_date && t.due_date >= weekStart && t.due_date <= weekEnd && t.status !== "archived");
  if (planned.length) {
    const done = planned.filter(isDone).length;
    out.push(`You completed ${done} of ${planned.length} task${planned.length === 1 ? "" : "s"} planned for this week.`);
  }

  const overdue = data.tasks.filter((t) => isOpen(t) && t.due_date && t.due_date < todayStr).length;
  if (overdue) out.push(`${overdue} open task${overdue === 1 ? " is" : "s are"} past the due date.`);

  const active = data.habits.filter((h) => !h.archived);
  if (active.length) {
    const scored = active.map((h) => ({ h, s: habitStats(h, data.entries) })).sort((a, b) => b.s.consistency - a.s.consistency);
    const best = scored[0];
    if (best && best.s.consistency > 0) out.push(`${best.h.name} has the highest consistency this month at ${best.s.consistency}%.`);
    const longest = [...scored].sort((a, b) => b.s.current - a.s.current)[0];
    if (longest && longest.s.current >= 3) out.push(`${longest.h.name} is on a ${longest.s.current}-${longest.h.frequency === "weekly" ? "week" : "day"} streak.`);
  }

  const since = toISODate(subDays(today, 6));
  const byArea = new Map<string, number>();
  data.tasks.forEach((t) => {
    const d = isDone(t) ? isoOfTimestamp(t.completed_at) : null;
    if (d && d >= since && t.area_id) byArea.set(t.area_id, (byArea.get(t.area_id) ?? 0) + 1);
  });
  const top = [...byArea.entries()].sort((a, b) => b[1] - a[1])[0];
  if (top) {
    const name = data.areaName(top[0]);
    if (name) out.push(`Most completed tasks in the last 7 days were in ${name} (${top[1]}).`);
  }

  const soon = data.goals
    .filter((g) => g.status === "active" && g.deadline)
    .map((g) => ({ g, days: differenceInCalendarDays(parseISO(g.deadline!), today) }))
    .filter((x) => x.days >= 0 && x.days <= 14)
    .sort((a, b) => a.days - b.days)[0];
  if (soon) out.push(`"${soon.g.title}" is due in ${soon.days} day${soon.days === 1 ? "" : "s"}.`);

  return out.slice(0, 5);
}
