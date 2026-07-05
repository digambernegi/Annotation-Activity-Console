import { TaskStatus, TaskType } from "../features/tasks/model/enums";

export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:4000/ws";

export const taskTypeOptions = [
  { label: "All types", value: "all" },
  { label: "Text", value: TaskType.TEXT },
  { label: "Audio", value: TaskType.AUDIO },
  { label: "Image", value: TaskType.IMAGE },
  { label: "Unknown", value: TaskType.UNKNOWN },
] as const;

export const taskStatusOptions = [
  { label: "All statuses", value: "all" },
  { label: "Todo", value: TaskStatus.TODO },
  { label: "In progress", value: TaskStatus.IN_PROGRESS },
  { label: "QA", value: TaskStatus.QA },
  { label: "Done", value: TaskStatus.DONE },
  { label: "Blocked", value: TaskStatus.BLOCKED },
  { label: "Unknown", value: TaskStatus.UNKNOWN },
] as const;

export const sortFieldOptions = [
  { label: "Updated at", value: "updatedAt" },
  { label: "Title", value: "title" },
  { label: "Annotation count", value: "annotationCount" },
] as const;

export const sortDirectionOptions = [
  { label: "Descending", value: "desc" },
  { label: "Ascending", value: "asc" },
] as const;
