import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchAllTaskPages,
  fetchTask as fetchTaskRequest,
  fetchTasks as fetchTasksRequest,
} from "../api/taskApi";
import { taskActions } from "./taskSlice";
import type { Task, TasksResponse } from "../model/types";

export const fetchTasks = createAsyncThunk<
  TasksResponse,
  { page: number; pageSize: number }
>("tasks/fetchTasks", async ({ page, pageSize }, thunkApi) => {
  const response = await fetchTasksRequest(page, pageSize);
  thunkApi.dispatch(taskActions.upsertTasks(response.items));
  return response;
});

export const fetchAllTasks = createAsyncThunk<Task[], { pageSize?: number } | void>(
  "tasks/fetchAllTasks",
  async (arg, thunkApi) => {
    const pageSize = arg?.pageSize ?? 20;
    const tasks = await fetchAllTaskPages(pageSize, (page) => {
      thunkApi.dispatch(taskActions.upsertTasks(page.items));
    });
    return tasks;
  },
);

export const fetchTask = createAsyncThunk<Task, string>(
  "tasks/fetchTask",
  async (id) => fetchTaskRequest(id),
);
