import { useEffect, useState } from "react";
import { updateLocation } from "./drivers";
import { describeError } from "./errors";

const SEND_EVERY_MS = 15000;

// Miramichi, for testing on a computer that has no real GPS position.
const TEST_LOCATION = { latitude: 47.03, longitude: -65.46 };

// While the driver is online, keeps sending their position to the API.
// Returns an error message to show, or null when everything is fine.
export function useDriverLocation(online: boolean, useTestLocation: boolean): string | null {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!online) {
      return;
    }

    let active = true;
    let lastSent = 0;

    async function send(latitude: number, longitude: number) {
      lastSent = Date.now();
      try {
        await updateLocation(latitude, longitude);
        if (active) {
          setError(null);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setError(describeError(err, "Could not send your location."));
        }
      }
    }

    if (useTestLocation) {
      void send(TEST_LOCATION.latitude, TEST_LOCATION.longitude);
      const timer = setInterval(() => {
        void send(TEST_LOCATION.latitude, TEST_LOCATION.longitude);
      }, SEND_EVERY_MS);

      return () => {
        active = false;
        clearInterval(timer);
        setError(null);
      };
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        // The browser can report many times a second: send at most every 15 seconds.
        if (Date.now() - lastSent < SEND_EVERY_MS) {
          return;
        }
        void send(position.coords.latitude, position.coords.longitude);
      },
      (positionError) => {
        if (active) {
          setError("Could not read your location: " + positionError.message);
        }
      },
      { enableHighAccuracy: true },
    );

    return () => {
      active = false;
      navigator.geolocation.clearWatch(watchId);
      setError(null);
    };
  }, [online, useTestLocation]);

  return error;
}
