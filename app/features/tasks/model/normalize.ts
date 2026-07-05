//outsourcing raw data into normalized
import { TaskStatus, TaskType } from "./enums";
import type {
  Task,
  TaskFeedEvent,
  TaskFeedAnnotationCreatedEvent,
  TaskFeedTaskAssignedEvent,
  TaskFeedTaskUpdatedEvent,
  TasksResponse,
  User,
} from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toTrimmedString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function toTimestamp(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function normalizeType(value: unknown): TaskType {
  switch (toTrimmedString(value)?.toLowerCase()) {
    case "text":
      return TaskType.TEXT;
    case "audio":
      return TaskType.AUDIO;
    case "image":
      return TaskType.IMAGE;
    default:
      return TaskType.UNKNOWN;
  }
}

function normalizeStatus(value: unknown): TaskStatus {
  const normalized = toTrimmedString(value)?.toLowerCase().replace(/[\s-]+/g, "_");

  switch (normalized) {
    case "todo":
      return TaskStatus.TODO;
    case "in_progress":
    case "inprogress":
      return TaskStatus.IN_PROGRESS;
    case "qa":
      return TaskStatus.QA;
    case "done":
      return TaskStatus.DONE;
    case "blocked":
      return TaskStatus.BLOCKED;
    default:
      return TaskStatus.UNKNOWN;
  }
}

function normalizeUser(value: unknown): User | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = toTrimmedString(value.id);
  const name = toTrimmedString(value.name);

  if (!id || !name) {
    return null;
  }

  return { id, name };
}

function normalizeMeta(value: unknown): Record<string, unknown> {
  return isRecord(value) ? { ...value } : {};
}

function normalizeTaskLike(rawTask: Record<string, unknown>, index = 0): Task {
  const id = toTrimmedString(rawTask.id) ?? `missing-id-${index + 1}`;
  const title = toTrimmedString(rawTask.title) ?? `Untitled task ${id}`;
  const rawType = toTrimmedString(rawTask.type);
  const rawStatus = toTrimmedString(rawTask.status);
  const rawAnnotationCount = rawTask.annotationCount ?? null;
  const rawUpdatedAt = rawTask.updatedAt ?? null;
  const normalizedType = normalizeType(rawTask.type);
  const normalizedStatus = normalizeStatus(rawTask.status);
  const normalizedAnnotationCount = toFiniteNumber(rawTask.annotationCount) ?? 0;
  const normalizedUpdatedAt = toTimestamp(rawTask.updatedAt);
  const assignee = normalizeUser(rawTask.assignee);
  const normalizationNotes: string[] = [];

  if (!rawType) {
    normalizationNotes.push("Missing type; normalized to unknown.");
  } else if (normalizedType === TaskType.UNKNOWN) {
    normalizationNotes.push(`Unknown task type "${rawType}" preserved as unknown.`);
  }

  if (!rawStatus) {
    normalizationNotes.push("Missing status; normalized to unknown.");
  } else if (normalizedStatus === TaskStatus.UNKNOWN) {
    normalizationNotes.push(`Unknown status "${rawStatus}" preserved as unknown.`);
  }

  if (normalizedUpdatedAt === null) {
    normalizationNotes.push("Missing or invalid updatedAt timestamp.");
  }

  if (rawAnnotationCount !== null && toFiniteNumber(rawAnnotationCount) === null) {
    normalizationNotes.push("annotationCount was not numeric; defaulted to 0.");
  }

  if (normalizedType === TaskType.TEXT) {
    return {
      type: TaskType.TEXT,
      status: normalizedStatus,
      id,
      title,
      rawType,
      rawStatus,
      rawAnnotationCount: rawAnnotationCount as string | number | null,
      rawUpdatedAt: rawUpdatedAt as string | number | null,
      assignee,
      annotationCount: normalizedAnnotationCount,
      updatedAt: normalizedUpdatedAt,
      meta: normalizeMeta(rawTask.meta),
      normalizationNotes,
    };
  }

  if (normalizedType === TaskType.AUDIO) {
    return {
      type: TaskType.AUDIO,
      status: normalizedStatus,
      id,
      title,
      rawType,
      rawStatus,
      rawAnnotationCount: rawAnnotationCount as string | number | null,
      rawUpdatedAt: rawUpdatedAt as string | number | null,
      assignee,
      annotationCount: normalizedAnnotationCount,
      updatedAt: normalizedUpdatedAt,
      meta: normalizeMeta(rawTask.meta),
      normalizationNotes,
    };
  }

  if (normalizedType === TaskType.IMAGE) {
    return {
      type: TaskType.IMAGE,
      status: normalizedStatus,
      id,
      title,
      rawType,
      rawStatus,
      rawAnnotationCount: rawAnnotationCount as string | number | null,
      rawUpdatedAt: rawUpdatedAt as string | number | null,
      assignee,
      annotationCount: normalizedAnnotationCount,
      updatedAt: normalizedUpdatedAt,
      meta: normalizeMeta(rawTask.meta),
      normalizationNotes,
    };
  }

  return {
    type: TaskType.UNKNOWN,
    status: normalizedStatus,
    id,
    title,
    rawType,
    rawStatus,
    rawAnnotationCount: rawAnnotationCount as string | number | null,
    rawUpdatedAt: rawUpdatedAt as string | number | null,
    assignee,
    annotationCount: normalizedAnnotationCount,
    updatedAt: normalizedUpdatedAt,
    meta: normalizeMeta(rawTask.meta),
    normalizationNotes,
  };
}

export function normalizeTask(rawTask: unknown, index = 0): Task {
  const candidate = isRecord(rawTask) ? rawTask : {};
  return normalizeTaskLike(candidate, index);
}

export function normalizeTasks(tasks: unknown): Task[] {
  if (!Array.isArray(tasks)) {
    return [];
  }

  return tasks.map((task, index) => normalizeTask(task, index));
}

export function normalizeTasksResponse(raw: unknown): TasksResponse {
  const response = isRecord(raw) ? raw : ({} as Record<string, unknown>);
  const page = Math.max(1, toFiniteNumber(response.page) ?? 1);
  const pageSize = Math.max(1, toFiniteNumber(response.pageSize) ?? 20);
  const total = Math.max(0, toFiniteNumber(response.total) ?? 0);

  return {
    page,
    pageSize,
    total,
    items: normalizeTasks(response.items),
  };
}

export function normalizeTaskEvent(raw: unknown): TaskFeedEvent | null {
  if (!isRecord(raw) || typeof raw.kind !== "string" || !isRecord(raw.payload)) {
    return null;
  }

  if (raw.kind === "task.updated") {
    const event: TaskFeedTaskUpdatedEvent = {
      kind: "task.updated",
      payload: {
        id: toTrimmedString(raw.payload.id) ?? "",
        status: raw.payload.status,
        updatedAt: raw.payload.updatedAt,
      },
    };

    return event.payload.id ? event : null;
  }

  if (raw.kind === "task.assigned") {
    const event: TaskFeedTaskAssignedEvent = {
      kind: "task.assigned",
      payload: {
        id: toTrimmedString(raw.payload.id) ?? "",
        assignee: raw.payload.assignee,
      },
    };

    return event.payload.id ? event : null;
  }

  if (raw.kind === "annotation.created") {
    const event: TaskFeedAnnotationCreatedEvent = {
      kind: "annotation.created",
      payload: {
        taskId: toTrimmedString(raw.payload.taskId) ?? "",
        by: raw.payload.by,
        at: raw.payload.at,
      },
    };

    return event.payload.taskId ? event : null;
  }

  return null;
}

export { normalizeType, normalizeStatus, normalizeUser, toFiniteNumber, toTimestamp };
