import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteRow, getOrCreateSettings, insertRow, listRows, updateRow, upsertHabitEntry } from "@/services/db";
import type { Insert, Row, TableName, Update } from "@/types";

export const qk = (t: TableName) => ["db", t] as const;

export function useRows<T extends TableName>(table: T) {
  return useQuery({ queryKey: qk(table), queryFn: () => listRows(table), staleTime: 30_000 });
}

export const useAreas = () => useRows("areas");
export const useTasks = () => useRows("tasks");
export const useProjects = () => useRows("projects");
export const useGoals = () => useRows("goals");
export const useMilestones = () => useRows("goal_milestones");
export const useHabits = () => useRows("habits");
export const useEntries = () => useRows("habit_entries");
export const useFocus = () => useRows("daily_focus");

export function useSettings() {
  return useQuery({ queryKey: ["db", "settings"], queryFn: getOrCreateSettings, staleTime: 60_000 });
}

const onErr = (e: unknown) => {
  const msg = e instanceof Error ? e.message : "Something went wrong";
  toast.error("Couldn't save", { description: msg });
};

export function useInsert<T extends TableName>(table: T) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: Insert<T>) => insertRow(table, v),
    onSuccess: (row) => {
      qc.setQueryData<Row<T>[]>(qk(table), (old) => (old ? [...old, row] : [row]));
      qc.invalidateQueries({ queryKey: ["db"] });
    },
    onError: onErr,
  });
}

export function useUpdate<T extends TableName>(table: T) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: Update<T> }) => updateRow(table, id, values),
    onMutate: async ({ id, values }) => {
      await qc.cancelQueries({ queryKey: qk(table) });
      const prev = qc.getQueryData<Row<T>[]>(qk(table));
      qc.setQueryData<Row<T>[]>(qk(table), (old) =>
        old?.map((r) => ((r as { id: string }).id === id ? ({ ...r, ...values } as Row<T>) : r)),
      );
      if (table === "settings") {
        qc.setQueryData<Row<"settings">>(["db", "settings"], (old) => (old ? { ...old, ...(values as object) } : old));
      }
      return { prev };
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(qk(table), ctx.prev);
      onErr(e);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["db"] }),
  });
}

export function useDelete(table: TableName) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteRow(table, id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: qk(table) });
      const prev = qc.getQueryData<{ id: string }[]>(qk(table));
      qc.setQueryData<{ id: string }[]>(qk(table), (old) => old?.filter((r) => r.id !== id));
      return { prev };
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(qk(table), ctx.prev);
      onErr(e);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["db"] }),
  });
}

export function useLogHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ habitId, date, value }: { habitId: string; date: string; value: number }) =>
      upsertHabitEntry(habitId, date, value),
    onMutate: async ({ habitId, date, value }) => {
      await qc.cancelQueries({ queryKey: qk("habit_entries") });
      const prev = qc.getQueryData<Row<"habit_entries">[]>(qk("habit_entries"));
      qc.setQueryData<Row<"habit_entries">[]>(qk("habit_entries"), (old = []) => {
        const exists = old.some((e) => e.habit_id === habitId && e.date === date);
        if (exists) return old.map((e) => (e.habit_id === habitId && e.date === date ? { ...e, value } : e));
        return [
          ...old,
          {
            id: `tmp-${habitId}-${date}`,
            habit_id: habitId,
            date,
            value,
            user_id: "",
            is_sample: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ];
      });
      return { prev };
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(qk("habit_entries"), ctx.prev);
      onErr(e);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qk("habit_entries") }),
  });
}

/** Everything the dashboard/XP needs in one place. */
export function useAllData() {
  const areas = useAreas();
  const tasks = useTasks();
  const projects = useProjects();
  const goals = useGoals();
  const milestones = useMilestones();
  const habits = useHabits();
  const entries = useEntries();
  const focus = useFocus();
  const settings = useSettings();
  const all = [areas, tasks, projects, goals, milestones, habits, entries, focus, settings];
  return {
    areas: areas.data ?? [],
    tasks: tasks.data ?? [],
    projects: projects.data ?? [],
    goals: goals.data ?? [],
    milestones: milestones.data ?? [],
    habits: habits.data ?? [],
    entries: entries.data ?? [],
    focus: focus.data ?? [],
    settings: settings.data,
    isLoading: all.some((q) => q.isLoading),
    error: all.find((q) => q.error)?.error as Error | undefined,
    refetch: () => all.forEach((q) => q.refetch()),
  };
}
