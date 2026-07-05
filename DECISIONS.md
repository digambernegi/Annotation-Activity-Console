# Assessment decisions

## Why thunks instead of RTK Query?

I used thunks because the assessment is small and the data flow is easier to: fetch, normalize, merge, render. RTK Query would also work, plus I have used React Query in my previous projects but didn't get enough chance to use redux so I opted it with intend to learn it more.

## How did you normalize the messy API?

I normalized everything at the boundary into a strict internal model. `type` is a discriminated union, `status` is normalized into a fixed enum, timestamps are converted to numbers, and bad or unknown values are preserved as `unknown` instead of crashing.

## How did you type the messy data?

I kept raw response types separate from the UI model types. That lets the app accept inconsistent backend payloads while still giving the React code safe, narrow task types.

## What is your real-time merge strategy?

Live websocket events merge by task id into the normalized store. If an event references a task that is not loaded yet, I create a placeholder entry so the update is still visible and does not get dropped.

## How is streamed content rendered safely?

The streamed summary is treated as untrusted markdown text. I read SSE chunks in `streamTaskSummary`, then render the accumulated string through a small safe markdown component instead of `dangerouslySetInnerHTML`. Raw HTML is never executed because it is rendered as text nodes, and unsafe links are filtered before they reach an anchor `href`.

## What about IndexedDB caching?

I implemented a small IndexedDB cache for the latest normalized task list. On boot, the app restores that snapshot first, marks it as cached, and then revalidates from the server so the UI never waits on the network before showing something useful.

Cache writes are delayed with a short timeout so large task lists are saved after paint instead of blocking interaction. If the network refresh is in flight or fails, the UI keeps showing the cached data and labels it as stale until fresh data arrives.

## What messy or edge data did you handle?

I handled unknown task types, inconsistent status casing, mixed timestamp formats, string counts, null assignees, and websocket events for unloaded tasks. I deliberately did not add heavier extras like virtualization or optimistic writes because they would add complexity without improving the core assessment signal.

## What would you do next with more time?

I would probably add a small timestamp for when the cache was last refreshed, and then trim a few more helper components only if they made the code easier to explain. I would also keep the bug-hunt `TaskTicker` separate from the assessment workspace unless the submission explicitly asked to swap it in.

## What bugs were in `TaskTicker`?

- The interval used a stale closure, so `tick` stopped updating correctly. A functional state update fixes that because each tick is derived from the latest value. eg. setTick((t) => t + 1)
- The component fetched before there was a selected task. Guarding on `selectedId` prevents an invalid request.
- The list update mutated state with `push` and returned the same array. Returning a new array fixes React state immutability.
- The render path sorted the state array in place. Copying before sort keeps render pure.
- The list used the array index as a key. Switching to `task.id` keeps row identity stable when ordering changes.

## Did you use AI, and how did you verify it?

Yes. I used AI to speed up scaffolding and repetitive wiring, styling, test cases, redux & thunk, typescript optimization then verified the result with TypeScript and Jest, plus manual review against the assessment brief.
