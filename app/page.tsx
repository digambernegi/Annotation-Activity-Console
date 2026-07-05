import { TaskConsole } from "@/app/features/tasks/components/TaskConsole";
import { TaskTicker } from "./component/TaskTicker";
import { BASE_URL } from "./lib/constants";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto w-full">
        <TaskConsole />
      </div>

      {/* <h1 className="my-5">Buggy Task Ticker</h1>
        <TaskTicker apiBase={BASE_URL} /> */}
    </main>
  );
}
