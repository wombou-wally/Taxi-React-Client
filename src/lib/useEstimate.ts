import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "./api";
import type { Place } from "./maps";
import type { EstimateResponse } from "./types";

export interface EstimateState {
  estimate: EstimateResponse | null;
  loading: boolean;
  error: string | null;
}

interface EstimateResult {
  key: string; // which pickup/drop-off pair this result belongs to
  estimate: EstimateResponse | null;
  error: string | null;
}

// Asks the API for one fare per vehicle type whenever both places are chosen.
export function useEstimate(pickup: Place | null, dropOff: Place | null): EstimateState {
  const [result, setResult] = useState<EstimateResult | null>(null);

  const key = pickup !== null && dropOff !== null ? `${pickup.id}|${dropOff.id}` : null;

  useEffect(() => {
    if (pickup === null || dropOff === null) {
      return;
    }

    let active = true;
    const requestKey = `${pickup.id}|${dropOff.id}`;

    apiFetch<EstimateResponse>("/api/fare/estimate", {
      method: "POST",
      body: {
        pickupLatitude: pickup.latitude,
        pickupLongitude: pickup.longitude,
        dropoffLatitude: dropOff.latitude,
        dropoffLongitude: dropOff.longitude,
      },
    })
      .then((estimate) => {
        if (active) {
          setResult({ key: requestKey, estimate, error: null });
        }
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          const message =
            err instanceof ApiError ? err.message : "Could not get the fare estimate.";
          setResult({ key: requestKey, estimate: null, error: message });
        }
      });

    return () => {
      active = false;
    };
  }, [pickup, dropOff]);

  // A result only counts if it belongs to the places currently chosen.
  const current = result !== null && result.key === key ? result : null;

  return {
    estimate: current !== null ? current.estimate : null,
    loading: key !== null && current === null,
    error: current !== null ? current.error : null,
  };
}
