"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { useTaskFeed } from "../hooks/useTaskFeed";
import { readLatestTaskSnapshot, createLatestTaskSnapshot, writeLatestTaskSnapshot } from "../cache/indexedDb";
import { selectAllTasks, selectTaskLoadSummary } from "../store/selectors";
import { taskActions } from "../store/taskSlice";
import { fetchAllTasks } from "../store/thunks";
import { TaskWorkspace } from "./TaskWorkspace";

export function TaskConsole() {
  const dispatch = useAppDispatch();
  const allTasks = useAppSelector(selectAllTasks);
  const taskSummary = useAppSelector(selectTaskLoadSummary);

  useTaskFeed();

  useEffect(() => {
    let active = true;

    void (async () => {
      const cachedSnapshot = await readLatestTaskSnapshot();
      if (!active || !cachedSnapshot) {
        if (active) {
          dispatch(fetchAllTasks());
        }
        return;
      }

      dispatch(
        taskActions.hydrateFromCache({
          tasks: cachedSnapshot.tasks,
          page: cachedSnapshot.page,
          pageSize: cachedSnapshot.pageSize,
          total: cachedSnapshot.total,
          selectedTaskId: cachedSnapshot.selectedTaskId,
          cacheSavedAt: cachedSnapshot.savedAt,
        }),
      );
      dispatch(fetchAllTasks());
    })();

    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (taskSummary.status !== "succeeded" || allTasks.length === 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      void writeLatestTaskSnapshot(
        createLatestTaskSnapshot({
          savedAt: Date.now(),
          tasks: allTasks,
          page: taskSummary.page,
          pageSize: taskSummary.pageSize,
          total: taskSummary.total,
          selectedTaskId: taskSummary.selectedTaskId,
        }),
      );
    }, 250);

    return () => window.clearTimeout(timer);
  }, [
    allTasks,
    taskSummary.page,
    taskSummary.pageSize,
    taskSummary.selectedTaskId,
    taskSummary.status,
    taskSummary.total,
  ]);

  return <TaskWorkspace />;
}
