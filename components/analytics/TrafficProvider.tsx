"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { TrafficReport } from "@/lib/stats/traffic";

// undefined while loading, null if storage is unavailable.
const TrafficContext = createContext<TrafficReport | null | undefined>(
  undefined,
);
export const useTraffic = () => useContext(TrafficContext);

export function TrafficProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [data, setData] = useState<TrafficReport | null>();
  const lastPage = useRef<string | null>(null);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    function refresh() {
      if (document.hidden) return;
      const view = lastPage.current !== pathname;
      lastPage.current = pathname;
      async function request() {
        const response = await fetch("/api/analytics", {
          method: view ? "POST" : "GET",
          headers: view ? { "x-portfolio-view": "1" } : undefined,
          cache: "no-store",
          keepalive: view,
          signal: AbortSignal.timeout(12000),
        });
        if (!response.ok) throw new Error("Traffic unavailable");
        setData(await response.json());
      }

      // Serialize first visits so rapid navigations and simultaneous tabs
      // get the date cookie before their next request.
      queue.current = queue.current
        .then(() =>
          view && navigator.locks
            ? navigator.locks.request("portfolio-view", request)
            : request(),
        )
        .catch(() => setData(null));
    }

    // Defer until mounted so React's development effect replay is harmless.
    const initial = window.setTimeout(refresh, 0);
    const timer =
      pathname === "/analytics"
        ? window.setInterval(refresh, 60_000)
        : undefined;
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [pathname]);

  return (
    <TrafficContext.Provider value={data}>{children}</TrafficContext.Provider>
  );
}
