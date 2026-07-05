import { normalizeTask } from "../model/normalize";
import { TaskStatus } from "../model/enums";
import { taskActions, tasksReducer } from "../store/taskSlice";

describe("task slice", () => {
  it("merges live feed updates into the store", () => {
    let state = tasksReducer(
      undefined,
      taskActions.upsertTasks([
        normalizeTask({
          id: "t1",
          title: "Task 1",
          type: "text",
          status: "todo",
          assignee: null,
          annotationCount: 1,
          updatedAt: 100,
        }),
      ]),
    );

    state = tasksReducer(
      state,
      taskActions.mergeFeedEvent({
        kind: "task.updated",
        payload: {
          id: "t1",
          status: "DONE",
          updatedAt: 200,
        },
      }),
    );

    state = tasksReducer(
      state,
      taskActions.mergeFeedEvent({
        kind: "annotation.created",
        payload: {
          taskId: "t1",
          by: "u1",
          at: 300,
        },
      }),
    );

    const task = state.entities.t1;

    expect(task?.status).toBe(TaskStatus.DONE);
    expect(task?.annotationCount).toBe(2);
    expect(task?.updatedAt).toBe(300);
    expect(task?.normalizationNotes.some((note) => note.includes("Live"))).toBe(true);
  });
});
