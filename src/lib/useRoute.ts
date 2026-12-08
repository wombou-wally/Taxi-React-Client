import { useEffect, useState } from "react";
import { getRoute } from "./maps";
import type { Place, Route } from "./maps";

export interface RouteState {
  route: Route | null;
  loading: boolean;
  error: boolean;
}

interface RouteResult {
  key: string; // which pickup/drop-off pair this result belongs to
  route: Route | null;
  failed: boolean;
}

// Fetches the driving route whenever both places are chosen.
export function useRoute(pickup: Place | null, dropOff: Place | null): RouteState {
  const [result, setResult] = useState<RouteResult | null>(null);

  const key = pickup !== null && dropOff !== null ? `${pickup.id}|${dropOff.id}` : null;

  useEffect(() => {
    if (pickup === null || dropOff === null) {
      return;
    }

    let active = true;
    const requestKey = `${pickup.id}|${dropOff.id}`;

    getRoute(pickup, dropOff)
      .then((route) => {
        if (active) {
          setResult({ key: requestKey, route, failed: false });
        }
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setResult({ key: requestKey, route: null, failed: true });
        }
      });

    return () => {
      active = false;
    };
  }, [pickup, dropOff]);

  // A result only counts if it belongs to the places currently chosen.
  const current = result !== null && result.key === key ? result : null;

  return {
    route: current !== null ? current.route : null,
    loading: key !== null && current === null,
    error: current !== null && current.failed,
  };
}
