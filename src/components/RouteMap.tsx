import type { Station } from "@/lib/chat-protocol";

export interface Progress {
  status: "running" | "done";
  /** How long the node took, once done. */
  ms?: number;
}

const DOT = {
  idle: "border-rule bg-surface",
  running: "border-signal bg-signal animate-arrive",
  done: "border-line bg-line",
};

/** The agent's graph as a transit line: across on phones, down the side on wide screens. */
export function RouteMap({ stations, progress }: { stations: Station[]; progress: Record<string, Progress> }) {
  return (
    <ol aria-label="Steps of the agent" className="flex lg:flex-col">
      {stations.map((station, i) => {
        const { status, ms } = progress[station.id] ?? {};
        const reached = Boolean(status);
        return (
          <li key={station.id} className="relative flex-1 lg:flex-none lg:pb-9 lg:pl-9 lg:last:pb-0">
            {i > 0 && (
              <span
                aria-hidden
                className={`absolute top-[7px] right-1/2 h-1 w-full lg:top-auto lg:right-auto lg:bottom-[calc(100%-0.5rem)] lg:left-[7px] lg:h-full lg:w-1 ${reached ? "bg-line" : "bg-rule"}`}
              />
            )}
            <span
              aria-hidden
              className={`relative z-10 mx-auto block size-[18px] rounded-full border-4 lg:absolute lg:top-0.5 lg:left-0 ${DOT[status ?? "idle"]}`}
            />
            <div className="mt-1.5 text-center lg:mt-0 lg:text-left">
              <p className="text-sm font-semibold lg:text-base">
                {station.name}
                {status === "running" && <span className="sr-only"> (working)</span>}
                {ms !== undefined && <span className="ml-2 font-normal text-muted tabular-nums">{(ms / 1000).toFixed(1)} s</span>}
              </p>
              <p className="hidden text-sm text-muted lg:block">{station.does}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
