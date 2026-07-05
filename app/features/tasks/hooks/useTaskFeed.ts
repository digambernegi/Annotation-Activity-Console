import { useEffect, useRef } from "react";
import { createTaskFeedSocket } from "../api/wsApi";
import { normalizeTaskEvent } from "../model/normalize";
import { useAppDispatch } from "@/app/store/hooks";
import { taskActions } from "../store/taskSlice";

export function useTaskFeed() {
  const dispatch = useAppDispatch();
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const socket = createTaskFeedSocket();
    socketRef.current = socket;

    socket.onmessage = (event) => {
      try {
        const parsed = JSON.parse(String(event.data));
        const normalized = normalizeTaskEvent(parsed);

        if (normalized) {
          dispatch(taskActions.mergeFeedEvent(normalized));
        }
      } catch {
        // ignore bad payloads from the mock stream
      }
    };

    return () => {
      socketRef.current?.close();
    };
  }, [dispatch]);
}
