import type { RootState } from "@/app/store";
import { normalizeTask } from "../model/normalize";
import { taskActions, tasksReducer } from "../store/taskSlice";
import { selectPageCount, selectVisibleTasks } from "../store/selectors";

function buildState(): RootState {
  let tasksState = tasksReducer(undefined, { type: "@@INIT" });

  tasksState = tasksReducer(
    tasksState,
    taskActions.upsertTasks([
      normalizeTask({ id: "t1", title: "Alpha", type: "text", status: "todo", annotationCount: 1, updatedAt: 10 }),
      normalizeTask({ id: "t2", title: "Beta", type: "audio", status: "done", annotationCount: 2, updatedAt: 20 }),
      normalizeTask({ id: "t3", title: "Gamma", type: "image", status: "blocked", annotationCount: 3, updatedAt: 30 }),
    ]),
  );

  tasksState = tasksReducer(tasksState, taskActions.setPageSize(2));

  return { tasks: tasksState } as RootState;
}

describe("task selectors", () => {
  it("paginates visible tasks", () => {
    const state = buildState();

    expect(selectPageCount(state)).toBe(2);
    expect(selectVisibleTasks(state).map((task) => task.id)).toEqual(["t3", "t2"]);

    const secondPageState = {
      ...state,
      tasks: tasksReducer(state.tasks, taskActions.setPage(2)),
    } as RootState;

    expect(selectVisibleTasks(secondPageState).map((task) => task.id)).toEqual(["t1"]);
  });

  it("filters by search text", () => {
    const state = buildState();
    const filteredState = {
      ...state,
      tasks: tasksReducer(state.tasks, taskActions.setSearch("beta")),
    } as RootState;

    expect(selectVisibleTasks(filteredState).map((task) => task.id)).toEqual(["t2"]);
  });
});
