import { createEntityAdapter, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  Task,
  TaskFeedEvent,
  TasksExtraState,
  TasksResponse,
  TaskFilters,
  User,
} from "../model/types";
import { TaskStatus, TaskType } from "../model/enums";
import { normalizeTask, normalizeUser } from "../model/normalize";
import { fetchAllTasks, fetchTasks, fetchTask } from "./thunks";

export const tasksAdapter = createEntityAdapter<Task, string>({
  selectId: (task: Task) => task.id,
  sortComparer: (a, b) => {
    const aTime = a.updatedAt ?? 0;
    const bTime = b.updatedAt ?? 0;
    return bTime - aTime;
  },
});

const initialFilters: TaskFilters = {
  type: "all",
  search: "",
  status: "all",
  sortBy: "updatedAt",
  sortOrder: "desc",
};

const initialState = tasksAdapter.getInitialState<TasksExtraState>({
  status: "idle",
  error: null,
  cacheState: "empty",
  cacheSavedAt: null,
  page: 1,
  pageSize: 20,
  total: 0,
  selectedTaskId: null,
  filters: initialFilters,
});

function mergeExistingTask(task: Task, patch: Record<string, unknown>): Task {
  const merged = {
    ...task,
    ...patch,
    normalizationNotes: [...task.normalizationNotes],
  };

  return normalizeTask(merged);
}

function ensureTask(state: typeof initialState, taskId: string): Task {
  const existing = state.entities[taskId];
  if (existing) {
    return existing;
  }

  const placeholder = normalizeTask({
    id: taskId,
    title: `Task ${taskId}`,
    type: TaskType.UNKNOWN,
    status: TaskStatus.UNKNOWN,
    assignee: null,
    annotationCount: 0,
    updatedAt: null,
    meta: {},
  });
  tasksAdapter.addOne(state, placeholder);
  return placeholder;
}

function mergeFeedEvent(state: typeof initialState, event: TaskFeedEvent) {
  if (event.kind === "task.updated") {
    const current = ensureTask(state, event.payload.id);
    const updatedTask = mergeExistingTask(current, {
      status: event.payload.status,
      updatedAt: event.payload.updatedAt,
    });
    updatedTask.normalizationNotes = [
      ...current.normalizationNotes,
      ...updatedTask.normalizationNotes,
      "Live task.updated event merged.",
    ];
    tasksAdapter.upsertOne(state, updatedTask);
    return;
  }

  if (event.kind === "task.assigned") {
    const current = ensureTask(state, event.payload.id);
    const assignee = normalizeUser(event.payload.assignee);
    const updatedTask = mergeExistingTask(current, { assignee });
    updatedTask.normalizationNotes = [
      ...current.normalizationNotes,
      ...updatedTask.normalizationNotes,
      "Live task.assigned event merged.",
    ];
    tasksAdapter.upsertOne(state, updatedTask);
    return;
  }

  if (event.kind === "annotation.created") {
    const current = ensureTask(state, event.payload.taskId);
    const updatedTask = mergeExistingTask(current, {
      annotationCount: current.annotationCount + 1,
      updatedAt: event.payload.at,
    });
    updatedTask.normalizationNotes = [
      ...current.normalizationNotes,
      ...updatedTask.normalizationNotes,
      "Live annotation.created event merged.",
    ];
    tasksAdapter.upsertOne(state, updatedTask);
  }
}

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setSelectedTask(state, action: PayloadAction<string | null>) {
      state.selectedTaskId = action.payload;
    },
    setSearch(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
      state.page = 1;
    },
    setTypeFilter(state, action: PayloadAction<TaskFilters["type"]>) {
      state.filters.type = action.payload;
      state.page = 1;
    },
    setStatusFilter(state, action: PayloadAction<TaskFilters["status"]>) {
      state.filters.status = action.payload;
      state.page = 1;
    },
    setSortBy(state, action: PayloadAction<TaskFilters["sortBy"]>) {
      state.filters.sortBy = action.payload;
    },
    setSortOrder(state, action: PayloadAction<TaskFilters["sortOrder"]>) {
      state.filters.sortOrder = action.payload;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setPageSize(state, action: PayloadAction<number>) {
      state.pageSize = action.payload;
      state.page = 1;
    },
    mergeFeedEvent(state, action: PayloadAction<TaskFeedEvent>) {
      mergeFeedEvent(state, action.payload);
    },
    hydrateFromCache(
      state,
      action: PayloadAction<{
        tasks: Task[];
        page: number;
        pageSize: number;
        total: number;
        selectedTaskId: string | null;
        cacheSavedAt: number;
      }>,
    ) {
      tasksAdapter.setAll(state, action.payload.tasks);
      state.page = action.payload.page;
      state.pageSize = action.payload.pageSize;
      state.total = action.payload.total;
      state.selectedTaskId = action.payload.selectedTaskId;
      state.status = "succeeded";
      state.error = null;
      state.cacheState = "cached";
      state.cacheSavedAt = action.payload.cacheSavedAt;
    },
    upsertTasks(state, action: PayloadAction<Task[]>) {
      tasksAdapter.upsertMany(state, action.payload);
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchAllTasks.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.cacheState = state.cacheState === "empty" ? "empty" : "stale";
      })
      .addCase(fetchAllTasks.fulfilled, (state, action) => {
        tasksAdapter.setAll(state, action.payload);
        state.total = action.payload.length;
        state.status = "succeeded";
        state.error = null;
        state.cacheState = "fresh";
        state.cacheSavedAt = Date.now();
      })
      .addCase(fetchAllTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to load tasks";
        state.cacheState = state.cacheState === "empty" ? "empty" : "stale";
      })
      .addCase(fetchTasks.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.cacheState = state.cacheState === "empty" ? "empty" : "stale";
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<TasksResponse>) => {
        tasksAdapter.upsertMany(state, action.payload.items);
        state.page = action.payload.page;
        state.pageSize = action.payload.pageSize;
        state.total = action.payload.total;
        state.status = "succeeded";
        state.error = null;
        state.cacheState = "fresh";
        state.cacheSavedAt = Date.now();
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to load tasks";
        state.cacheState = state.cacheState === "empty" ? "empty" : "stale";
      })
      .addCase(fetchTask.fulfilled, (state, action) => {
        tasksAdapter.upsertOne(state, action.payload);
      });
  },
});

export const taskActions = taskSlice.actions;
export const tasksReducer = taskSlice.reducer;
