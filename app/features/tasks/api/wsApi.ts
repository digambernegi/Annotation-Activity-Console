export function createTaskFeedSocket() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
  const socketUrl = baseUrl.replace(/^http/, "ws");
  return new WebSocket(`${socketUrl}/ws`);
}
