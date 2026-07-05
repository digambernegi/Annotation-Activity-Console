import { useEffect, useState } from "react";
import { streamTaskSummary } from "../api/summaryApi";

export interface SummaryStreamState {
  content: string;
  loading: boolean;
  error: string | null;
}

export function useSummaryStream(taskId: string | null) {
  const [state, setState] = useState<SummaryStreamState>({
    content: "",
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!taskId) {
      setState({ content: "", loading: false, error: null });
      return;
    }

    const controller = new AbortController();
    setState({ content: "", loading: true, error: null });

    void streamTaskSummary(
      taskId,
      (chunk) => {
        setState((current) => ({
          content: current.content + chunk,
          loading: true,
          error: null,
        }));
      },
      controller.signal,
    )
      .then(() => {
        setState((current) => ({ ...current, loading: false }));
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            content: "",
            loading: false,
            error: error instanceof Error ? error.message : "Summary stream failed",
          });
        }
      });

    return () => controller.abort();
  }, [taskId]);

  return state;
}
