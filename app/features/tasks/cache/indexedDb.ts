import type { Task } from "../model/types";

const databaseName = "assessment-task-cache";
const databaseVersion = 1;
const storeName = "snapshots";
const latestSnapshotKey = "latest-task-list";

export interface TaskListCacheSnapshot {
  key: string;
  savedAt: number;
  tasks: Task[];
  page: number;
  pageSize: number;
  total: number;
  selectedTaskId: string | null;
}

function isIndexedDbAvailable() {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (!isIndexedDbAvailable()) {
    return Promise.resolve(null);
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(databaseName, databaseVersion);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(storeName)) {
        database.createObjectStore(storeName, { keyPath: "key" });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to open IndexedDB cache"));
    };
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

export async function readLatestTaskSnapshot(): Promise<TaskListCacheSnapshot | null> {
  let database: IDBDatabase | null = null;

  try {
    database = await openDatabase();
    if (!database) {
      return null;
    }

    const transaction = database.transaction(storeName, "readonly");
    const store = transaction.objectStore(storeName);
    const snapshot = await requestToPromise<TaskListCacheSnapshot | undefined>(store.get(latestSnapshotKey));
    return snapshot ?? null;
  } catch {
    return null;
  } finally {
    database?.close();
  }
}

export async function writeLatestTaskSnapshot(snapshot: TaskListCacheSnapshot): Promise<boolean> {
  let database: IDBDatabase | null = null;

  try {
    database = await openDatabase();
    if (!database) {
      return false;
    }

    const transaction = database.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    store.put(snapshot);
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB write aborted"));
      transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB write failed"));
    });
    return true;
  } catch {
    return false;
  } finally {
    database?.close();
  }
}

export function createLatestTaskSnapshot(
  snapshot: Omit<TaskListCacheSnapshot, "key">,
): TaskListCacheSnapshot {
  return {
    ...snapshot,
    key: latestSnapshotKey,
  };
}
