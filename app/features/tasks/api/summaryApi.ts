import { getApiBaseUrl } from "@/app/types/api";

export async function streamTaskSummary(
  taskId: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(`${getApiBaseUrl()}/api/tasks/${taskId}/summary`, {
    signal,
  });

  if (!response.ok || !response.body) {
    throw new Error(`Failed to load summary for ${taskId}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });

    let separatorIndex = buffer.indexOf("\n\n");
    while (separatorIndex !== -1) {
      const frame = buffer.slice(0, separatorIndex);
      buffer = buffer.slice(separatorIndex + 2);

      const eventName = frame
        .split("\n")
        .find((line) => line.startsWith("event:"))
        ?.slice("event:".length)
        .trim();
      const data = frame
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim())
        .join("\n");

      if (eventName === "done") {
        return;
      }

      if (data) {
        onChunk(JSON.parse(data) as string);
      }

      separatorIndex = buffer.indexOf("\n\n");
    }
  }
}
