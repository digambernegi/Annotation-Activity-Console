"use client";

import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string;
  title: string;
  updatedAt: number;
};

type TasksResponse = {
  items?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toTask(rawTask: unknown): Task | null {
  if (!isRecord(rawTask)) {
    return null;
  }

  const id = typeof rawTask.id === "string" ? rawTask.id.trim() : "";
  const title = typeof rawTask.title === "string" ? rawTask.title.trim() : "";
  const updatedAt =
    typeof rawTask.updatedAt === "number"
      ? rawTask.updatedAt
      : typeof rawTask.updatedAt === "string"
        ? Date.parse(rawTask.updatedAt)
        : Number.NaN;

  if (!id || !title || !Number.isFinite(updatedAt)) {
    return null;
  }

  return { id, title, updatedAt };
}

function toMilliseconds(timestamp: number) {
  return timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp;
}

function formatRelativeSeconds(updatedAt: number, now: number): string {
  // Assuming toMilliseconds is defined elsewhere in your file
  const updatedAtMs = toMilliseconds(updatedAt);
  const nowMs = toMilliseconds(now);
  const seconds = Math.max(0, Math.floor((nowMs - updatedAtMs) / 1000));

  const ONE_DAY = 86400;
  const SEVEN_DAYS = ONE_DAY * 7;

  // 1. If older than 7 days, switch to an absolute calendar date
  if (seconds > SEVEN_DAYS) {
    return new Date(updatedAtMs).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  // 2. Define recent time intervals
  const intervals = [
    { label: 'day', seconds: ONE_DAY },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 }
  ] as const;

  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  // 3. Find the largest matching recent interval
  for (const interval of intervals) {
    if (seconds >= interval.seconds) {
      const value = Math.floor(seconds / interval.seconds);
      return rtf.format(-value, interval.label);
    }
  }

  // 4. Handle seconds or "just now"
  return seconds > 10 ? rtf.format(-seconds, 'second') : 'just now';
}


export function TaskTicker({ apiBase }: { apiBase: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTick((current) => current + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`${apiBase}/api/tasks?page=1&pageSize=10`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load tasks (${response.status})`);
        }

        return response.json() as Promise<TasksResponse>;
      })
      .then((response) => {
        const items = Array.isArray(response.items) ? response.items : [];
        const normalized = items.map(toTask).filter((task): task is Task => task !== null);
        setTasks(normalized);
        setSelectedId((current) => current ?? normalized[0]?.id ?? null);
      })
      .catch((fetchError: unknown) => {
        if (!controller.signal.aborted) {
          setError(fetchError instanceof Error ? fetchError.message : "Failed to load ticker tasks");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [apiBase]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const controller = new AbortController();

    fetch(`${apiBase}/api/tasks/${selectedId}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load task ${selectedId}`);
        }

        return response.json();
      })
      .then((rawTask: unknown) => {
        const task = toTask(rawTask);
        if (!task) {
          return;
        }

        setTasks((currentTasks) => {
          const nextTasks = [task, ...currentTasks.filter((item) => item.id !== task.id)];
          return [...nextTasks].sort((left, right) => right.updatedAt - left.updatedAt);
        });
      })
      .catch((fetchError: unknown) => {
        if (!controller.signal.aborted) {
          setError(fetchError instanceof Error ? fetchError.message : "Failed to refresh selected task");
        }
      });

    return () => controller.abort();
  }, [apiBase, selectedId]);

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((left, right) => right.updatedAt - left.updatedAt);
  }, [tasks]);

  const now = useMemo(() => Date.now(), [tick]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">TaskTicker</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">Recent task activity</h2>
          <p className="mt-1 text-sm text-slate-500">
            {loading ? "Loading..." : "A compact live list with a ticking relative time display."}
          </p>
        </div>
        <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-600">
          {sortedTasks.length} items
        </div>
      </div>

      {error ? <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <ul className="mt-4 space-y-2">
        {sortedTasks.map((task) => {
          const isSelected = task.id === selectedId;

          return (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => setSelectedId(task.id)}
                className={[
                  "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition",
                  isSelected
                    ? "border-slate-400 bg-slate-100"
                    : "border-slate-200 bg-white hover:bg-slate-50",
                ].join(" ")}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium text-slate-950">{task.title}</span>
                  <span className="block text-xs text-slate-500">{task.id}</span>
                </span>
                <span className="ml-4 shrink-0 text-sm text-slate-600">
                  {formatRelativeSeconds(task.updatedAt, now)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
