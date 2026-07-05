import { fetchAllTaskPages, fetchTask, fetchTasks } from "../api/taskApi";
import { TaskStatus, TaskType } from "../model/enums";

const apiFetch = jest.fn();

jest.mock("@/app/types/api", () => ({
  apiFetch: (...args: unknown[]) => apiFetch(...args),
}));

describe("task api helpers", () => {
  beforeEach(() => {
    apiFetch.mockReset();
  });

  it("normalizes task pages", async () => {
    apiFetch.mockResolvedValueOnce({
      page: "1",
      pageSize: "2",
      total: "3",
      items: [
        {
          id: "t1",
          title: "Task 1",
          type: "text",
          status: "todo",
          assignee: null,
          annotationCount: "1",
          updatedAt: 10,
          meta: {},
        },
        {
          id: "t2",
          title: "Task 2",
          type: "video",
          status: "done",
          assignee: null,
          annotationCount: "4",
          updatedAt: 20,
          meta: {},
        },
      ],
    });

    const response = await fetchTasks(1, 2);

    expect(apiFetch).toHaveBeenCalledWith("/api/tasks?page=1&pageSize=2");
    expect(response.page).toBe(1);
    expect(response.pageSize).toBe(2);
    expect(response.total).toBe(3);
    expect(response.items[0]).toMatchObject({
      id: "t1",
      type: TaskType.TEXT,
      status: TaskStatus.TODO,
      annotationCount: 1,
    });
    expect(response.items[1].type).toBe(TaskType.UNKNOWN);
  });

  it("fetches a single task", async () => {
    apiFetch.mockResolvedValueOnce({
      id: "t9",
      title: "Task 9",
      type: "audio",
      status: "done",
      assignee: { id: "u1", name: "Asha" },
      annotationCount: 5,
      updatedAt: 100,
      meta: {},
    });

    const task = await fetchTask("t9");

    expect(apiFetch).toHaveBeenCalledWith("/api/tasks/t9");
    expect(task.id).toBe("t9");
    expect(task.type).toBe(TaskType.AUDIO);
  });

  it("loads all pages", async () => {
    apiFetch
      .mockResolvedValueOnce({
        page: 1,
        pageSize: 2,
        total: 3,
        items: [
          {
            id: "t1",
            title: "Task 1",
            type: "text",
            status: "todo",
            assignee: null,
            annotationCount: 1,
            updatedAt: 10,
            meta: {},
          },
          {
            id: "t2",
            title: "Task 2",
            type: "audio",
            status: "done",
            assignee: null,
            annotationCount: 2,
            updatedAt: 20,
            meta: {},
          },
        ],
      })
      .mockResolvedValueOnce({
        page: 2,
        pageSize: 2,
        total: 3,
        items: [
          {
            id: "t3",
            title: "Task 3",
            type: "image",
            status: "qa",
            assignee: null,
            annotationCount: 3,
            updatedAt: 30,
            meta: {},
          },
        ],
      });

    const onPageLoaded = jest.fn();
    const tasks = await fetchAllTaskPages(2, onPageLoaded);

    expect(tasks).toHaveLength(3);
    expect(onPageLoaded).toHaveBeenCalledTimes(2);
    expect(apiFetch).toHaveBeenNthCalledWith(1, "/api/tasks?page=1&pageSize=2");
    expect(apiFetch).toHaveBeenNthCalledWith(2, "/api/tasks?page=2&pageSize=2");
  });
});
