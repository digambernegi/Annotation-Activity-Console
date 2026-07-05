import { apiFetch } from "@/app/types/api";
import { normalizeTask, normalizeTasksResponse } from "../model/normalize";
import type { RawTask, RawTasksResponse, Task, TasksResponse } from "../model/types";

export async function fetchTasks(page: number, pageSize: number): Promise<TasksResponse> {
  const response = await apiFetch<RawTasksResponse>(`/api/tasks?page=${page}&pageSize=${pageSize}`);
  return normalizeTasksResponse(response);
}

export async function fetchTask(id: string): Promise<Task> {
  const task = await apiFetch<RawTask>(`/api/tasks/${id}`);
  return normalizeTask(task);
}

export async function fetchAllTaskPages(
  pageSize: number,
  onPageLoaded?: (page: TasksResponse) => void,
): Promise<Task[]> {
  const firstPage = await fetchTasks(1, pageSize);
  const pages: Task[] = [...firstPage.items];
  onPageLoaded?.(firstPage);

  const totalPages = Math.max(1, Math.ceil(firstPage.total / firstPage.pageSize));
  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await fetchTasks(page, pageSize);
    pages.push(...nextPage.items);
    onPageLoaded?.(nextPage);
  }

  return pages;
}
