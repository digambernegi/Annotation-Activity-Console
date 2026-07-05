import type { TaskStatus, TaskType } from "./enums";

export interface RawUser {
  id: string;
  name: string;
}

export interface RawTask {
  id: unknown;
  title: unknown;
  type: unknown;
  status: unknown;
  assignee: unknown;
  annotationCount: unknown;
  updatedAt: unknown;
  meta: unknown;
}

export interface RawTasksResponse {
  page: unknown;
  pageSize: unknown;
  total: unknown;
  items: unknown;
}

export interface User {
  id: string;
  name: string;
}

export interface TaskBase {
  id: string;
  title: string;
  rawType: string | null;
  rawStatus: string | null;
  rawAnnotationCount: string | number | null;
  rawUpdatedAt: string | number | null;
  assignee: User | null;
  annotationCount: number;
  updatedAt: number | null;
  meta: Record<string, unknown>;
  normalizationNotes: string[];
}

export interface TextTask extends TaskBase {
  type: TaskType.TEXT;
  status: TaskStatus;
}

export interface AudioTask extends TaskBase {
  type: TaskType.AUDIO;
  status: TaskStatus;
}

export interface ImageTask extends TaskBase {
  type: TaskType.IMAGE;
  status: TaskStatus;
}

export interface UnknownTask extends TaskBase {
  type: TaskType.UNKNOWN;
  status: TaskStatus;
}

export type Task = TextTask | AudioTask | ImageTask | UnknownTask;

export interface TasksResponse {
  page: number;
  pageSize: number;
  total: number;
  items: Task[];
}

export interface TaskFilters {
  type: TaskType | "all";
  status: TaskStatus | "all";
  search: string;
  sortBy: "updatedAt" | "title" | "annotationCount";
  sortOrder: "asc" | "desc";
}

export interface TasksExtraState {
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  cacheState: "empty" | "cached" | "stale" | "fresh";
  cacheSavedAt: number | null;
  page: number;
  pageSize: number;
  total: number;
  selectedTaskId: string | null;
  filters: TaskFilters;
}

export interface TaskFeedTaskUpdatedEvent {
  kind: "task.updated";
  payload: {
    id: string;
    status: unknown;
    updatedAt: unknown;
  };
}

export interface TaskFeedTaskAssignedEvent {
  kind: "task.assigned";
  payload: {
    id: string;
    assignee: unknown;
  };
}

export interface TaskFeedAnnotationCreatedEvent {
  kind: "annotation.created";
  payload: {
    taskId: string;
    by: unknown;
    at: unknown;
  };
}

export type TaskFeedEvent =
  | TaskFeedTaskUpdatedEvent
  | TaskFeedTaskAssignedEvent
  | TaskFeedAnnotationCreatedEvent;
