"use client";

import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { selectPageCount, selectTaskLoadSummary } from "../store/selectors";
import { taskActions } from "../store/taskSlice";
import { useSummaryStream } from "../hooks/useSummaryStream";
import type { Task } from "../model/types";
import { SafeMarkdown } from "./SafeMarkdown";

function formatTimestamp(value: number | null) {
  if (value === null) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "full",
    timeStyle: "medium",
  }).format(value);
}

function statusTone(status: string) {
  switch (status) {
    case "done":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "in_progress":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "qa":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "blocked":
      return "border-rose-200 bg-rose-50 text-rose-800";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

export function TaskDetails({ task }: Readonly<{ task: Task | null }>) {
  const dispatch = useAppDispatch();
  const summary = useSummaryStream(task?.id ?? null);
  const pageCount = useAppSelector(selectPageCount);
  const taskState = useAppSelector(selectTaskLoadSummary);

  return (
    <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Task details</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">Selected task and live summary</h2>
          <p className="text-sm text-slate-500">
            {task ? "Selected task and streamed summary." : "Pick a task to view the detail pane."}
          </p>
        </div>

        {task ? (
          <button
            type="button"
            onClick={() => dispatch(taskActions.setSelectedTask(null))}
            className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Clear
          </button>
        ) : null}
      </div>

      {task ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-semibold text-slate-950">{task.title}</h3>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusTone(task.status)}`}>
                {task.status}
              </span>
            </div>
            <div className="mt-2 text-sm text-slate-600">{task.id}</div>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <InfoRow label="Type" value={task.type} />
              <InfoRow label="Annotations" value={String(task.annotationCount)} />
              <InfoRow label="Updated" value={formatTimestamp(task.updatedAt)} />
              <InfoRow label="Assignee" value={task.assignee?.name ?? "Unassigned"} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Streamed summary</h4>
              <span className="text-xs text-slate-400">{summary.loading ? "Streaming..." : "Ready"}</span>
            </div>
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-900">
              {summary.error ? (
                <p className="text-rose-700">{summary.error}</p>
              ) : summary.content ? (
                <SafeMarkdown content={summary.content} />
              ) : (
                <p className="text-slate-500">
                  {summary.loading ? "Loading streamed summary..." : "Select a task to stream its summary."}
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-sm text-slate-600">
          <p className="font-medium text-slate-800">No task selected.</p>
          <p className="mt-2">
            The workspace currently has {taskState.total} records across {pageCount} pages. Choose a row to inspect
            the detail view and streamed summary.
          </p>
        </div>
      )}
    </aside>
  );
}

function InfoRow({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="rounded-2xl bg-white px-3 py-3">
      <div className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</div>
      <div className="mt-1 font-medium text-slate-900">{value}</div>
    </div>
  );
}
