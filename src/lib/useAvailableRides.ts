import { useEffect, useState } from "react";
import { getAvailableRides } from "./rides";
import { describeError } from "./errors";
import type { AvailableRide } from "./types";

const POLL_EVERY_MS = 8000;

interface AvailableRidesState {
  rides: AvailableRide[];
  error: string | null;
}

// While enabled, loads the open ride requests near the driver and refreshes them every few seconds.
// (Live updates through SignalR can replace the polling later.)
export function useAvailableRides(enabled: boolean): AvailableRidesState {
  const [state, setState] = useState<AvailableRidesState>({ rides: [], error: null });

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    async function load() {
      try {
        const rides = await getAvailableRides();
        if (active) {
          setState({ rides, error: null });
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setState({ rides: [], error: describeError(err, "Could not load ride requests.") });
        }
      }
    }

    // The first position takes a moment to reach the API, so the first load waits a little.
    const first = setTimeout(load, 2500);
    const timer = setInterval(load, POLL_EVERY_MS);

    return () => {
      active = false;
      clearTimeout(first);
      clearInterval(timer);
      setState({ rides: [], error: null });
    };
  }, [enabled]);

  return state;
}
