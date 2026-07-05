//For Inconsistent data
export enum TaskType {
  TEXT = "text",
  AUDIO = "audio",
  IMAGE = "image",
  UNKNOWN = "unknown",
}

export enum TaskStatus {
  TODO = "todo",
  IN_PROGRESS = "In-progress",
  QA = "qa",
  DONE = "done",
  BLOCKED = "blocked",
  UNKNOWN = "unknown",
}

// Why enum instead of string unions?

// Either is acceptable.

// I prefer enums here because:

// Easier autocomplete
// Explicit values
// Easier comparisons
// Cleaner normalization

// For example:

// if (task.status === TaskStatus.DONE) {
//   ...
// }

// instead of

// if (task.status === "done") {
//   ...
// }
