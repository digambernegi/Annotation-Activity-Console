import { streamTaskSummary } from "../api/summaryApi";
import { TextEncoder } from "util";

describe("summary api", () => {
  it("streams summary chunks until done", async () => {
    const fetchMock = jest.fn();
    const encoder = new TextEncoder();
    const chunks = [
      encoder.encode('data: "Hello"\n\n'),
      encoder.encode('data: " world"\n\n'),
      encoder.encode('event: done\ndata: end\n\n'),
    ];
    let index = 0;

    fetchMock.mockResolvedValue({
      ok: true,
      body: {
        getReader() {
          return {
            read: async () => {
              if (index >= chunks.length) {
                return { done: true, value: undefined };
              }

              const value = chunks[index];
              index += 1;
              return { done: false, value };
            },
          };
        },
      },
    });

    const originalFetch = global.fetch;
    global.fetch = fetchMock as typeof fetch;

    const onChunk = jest.fn();

    await streamTaskSummary("t1", onChunk);

    expect(onChunk).toHaveBeenNthCalledWith(1, "Hello");
    expect(onChunk).toHaveBeenNthCalledWith(2, " world");
    global.fetch = originalFetch;
  });
});
