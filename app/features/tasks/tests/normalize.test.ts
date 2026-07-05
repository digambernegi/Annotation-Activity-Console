import { normalizeStatus, normalizeTask, normalizeTaskEvent, normalizeType, normalizeUser } from "../model/normalize";
import { TaskStatus, TaskType } from "../model/enums";

describe("task normalization", () => {
  it("normalizes mixed task payloads", () => {
    const task = normalizeTask({
      id: " t-1 ",
      title: "  Mixed payload  ",
      type: "VIDEO",
      status: "InProgress",
      assignee: { id: "u1", name: "Asha" },
      annotationCount: "12a",
      updatedAt: "2024-07-01T10:00:00.000Z",
      meta: { priority: "high" },
    });

    expect(task).toMatchObject({
      id: "t-1",
      title: "Mixed payload",
      type: TaskType.UNKNOWN,
      status: TaskStatus.IN_PROGRESS,
      assignee: { id: "u1", name: "Asha" },
      annotationCount: 0,
      meta: { priority: "high" },
    });
    expect(task.updatedAt).toBe(1719828000000);
    expect(task.normalizationNotes).toContain('Unknown task type "VIDEO" preserved as unknown.');
    expect(task.normalizationNotes).toContain("annotationCount was not numeric; defaulted to 0.");
  });

  it("normalizes malformed records safely", () => {
    const task = normalizeTask(null);

    expect(task.id).toContain("missing-id");
    expect(task.type).toBe(TaskType.UNKNOWN);
    expect(task.status).toBe(TaskStatus.UNKNOWN);
    expect(task.assignee).toBeNull();
  });

  it("normalizes task feed events", () => {
    expect(
      normalizeTaskEvent({
        kind: "task.updated",
        payload: {
          id: "t-7",
          status: "DONE",
          updatedAt: 1719828000000,
        },
      }),
    ).toEqual({
      kind: "task.updated",
      payload: {
        id: "t-7",
        status: "DONE",
        updatedAt: 1719828000000,
      },
    });

    expect(
      normalizeTaskEvent({
        kind: "annotation.created",
        payload: {
          taskId: " ",
          by: "u1",
          at: 1719828000000,
        },
      }),
    ).toBeNull();
  });

  it("normalizes helper primitives", () => {
    expect(normalizeType("audio")).toBe(TaskType.AUDIO);
    expect(normalizeStatus("blocked")).toBe(TaskStatus.BLOCKED);
    expect(normalizeUser({ id: "u2", name: "Ben" })).toEqual({ id: "u2", name: "Ben" });
  });
});
