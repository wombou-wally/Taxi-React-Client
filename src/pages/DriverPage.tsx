import { useEffect, useState } from "react";
import { useAuth } from "../auth/useAuth";
import { goOffline, goOnline, listMyVehicles } from "../lib/drivers";
import { describeError } from "../lib/errors";
import { formatMoney } from "../lib/format";
import {
  acceptRide,
  completeRide,
  driverCancelRide,
  getMyRides,
  startRide,
} from "../lib/rides";
import type { AvailableRide, DriverVehicle, Ride } from "../lib/types";
import { useAvailableRides } from "../lib/useAvailableRides";
import { useDriverLocation } from "../lib/useDriverLocation";
import "./DriverPage.css";

function isActive(ride: Ride): boolean {
  return ride.status === "Accepted" || ride.status === "InProgress";
}

function place(address: string | null | undefined, lat: number, lng: number): string {
  return address ?? lat.toFixed(4) + ", " + lng.toFixed(4);
}

export default function DriverPage() {
  const { profile, logout } = useAuth();

  const [vehicles, setVehicles] = useState<DriverVehicle[]>([]);
  const [vehicleId, setVehicleId] = useState<number | null>(null);
  const [online, setOnline] = useState(false);
  const [useTestLocation, setUseTestLocation] = useState(false);
  const [ride, setRide] = useState<Ride | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Loads the driver's vehicles and any ride they are already working on.
  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [list, rides] = await Promise.all([listMyVehicles(), getMyRides()]);
        if (!active) {
          return;
        }
        setVehicles(list);
        setVehicleId((current) => current ?? list[0]?.id ?? null);
        setRide(rides.find(isActive) ?? null);
      } catch (err) {
        console.error(err);
        if (active) {
          setError(describeError(err, "Could not load your driver data."));
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const locationError = useDriverLocation(online, useTestLocation);
  const available = useAvailableRides(online && ride === null);

  // Runs one action, shows its error if it fails.
  async function run(action: () => Promise<void>, fallback: string) {
    if (busy) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      console.error(err);
      setError(describeError(err, fallback));
    } finally {
      setBusy(false);
    }
  }

  function handleGoOnline() {
    if (vehicleId === null) {
      setError("Add a vehicle first, then choose it.");
      return;
    }
    void run(async () => {
      const result = await goOnline(vehicleId);
      setOnline(result.isOnline);
    }, "Could not go online.");
  }

  function handleGoOffline() {
    void run(async () => {
      const result = await goOffline();
      setOnline(result.isOnline);
    }, "Could not go offline.");
  }

  function handleAccept(target: AvailableRide) {
    void run(async () => {
      setRide(await acceptRide(target.id));
    }, "Could not accept this ride.");
  }

  function handleStart(target: Ride) {
    void run(async () => {
      setRide(await startRide(target.id));
    }, "Could not start the ride.");
  }

  function handleComplete(target: Ride) {
    void run(async () => {
      await completeRide(target.id);
      setRide(null);
    }, "Could not complete the ride.");
  }

  function handleDrop(target: Ride) {
    void run(async () => {
      await driverCancelRide(target.id);
      setRide(null);
    }, "Could not drop the ride.");
  }

  return (
    <div className="driver-page">
      <header className="page-header">
        <h1>Taxi</h1>
        <div className="page-header-user">
          <span>Hello, {profile?.fullName ?? "there"}</span>
          <button type="button" className="logout-button" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="driver-content">
        <section className="panel-card">
          <h2>
            Status: <span className={online ? "badge online" : "badge offline"}>{online ? "Online" : "Offline"}</span>
          </h2>

          <label htmlFor="vehicle" className="driver-label">
            Vehicle
          </label>
          <select
            id="vehicle"
            className="driver-select"
            value={vehicleId ?? ""}
            disabled={online || vehicles.length === 0}
            onChange={(e) => setVehicleId(Number(e.target.value))}
          >
            {vehicles.length === 0 && <option value="">No vehicle yet</option>}
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.model} - {v.plateNumber}
              </option>
            ))}
          </select>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={useTestLocation}
              disabled={online}
              onChange={(e) => setUseTestLocation(e.target.checked)}
            />
            Use a test location (Miramichi) instead of my GPS
          </label>

          {online ? (
            <button type="button" className="secondary-button" disabled={busy} onClick={handleGoOffline}>
              Go offline
            </button>
          ) : (
            <button type="button" className="submit-button" disabled={busy} onClick={handleGoOnline}>
              Go online
            </button>
          )}

          {error !== null && <p className="error-message">{error}</p>}
          {locationError !== null && <p className="error-message">{locationError}</p>}
        </section>

        {ride !== null && (
          <section className="panel-card">
            <h2>Current ride</h2>
            <p className="subtitle">Status: {ride.status}</p>
            <ul className="ride-details">
              <li>
                <span>Pickup</span> {place(ride.pickupAddress, ride.pickupLat, ride.pickupLog)}
              </li>
              <li>
                <span>Drop-off</span> {place(ride.dropoffAddress, ride.dropoffLat, ride.dropoffLog)}
              </li>
              <li>
                <span>Fare</span> {formatMoney(ride.estimatedFare)}
              </li>
            </ul>
            <div className="button-row">
              {ride.status === "Accepted" && (
                <>
                  <button type="button" className="submit-button" disabled={busy} onClick={() => handleStart(ride)}>
                    Start ride
                  </button>
                  <button type="button" className="secondary-button" disabled={busy} onClick={() => handleDrop(ride)}>
                    Drop ride
                  </button>
                </>
              )}
              {ride.status === "InProgress" && (
                <button type="button" className="submit-button" disabled={busy} onClick={() => handleComplete(ride)}>
                  Complete ride
                </button>
              )}
            </div>
          </section>
        )}

        {online && ride === null && (
          <section className="panel-card">
            <h2>Ride requests near you</h2>
            {available.error !== null && <p className="error-message">{available.error}</p>}
            {available.error === null && available.rides.length === 0 && (
              <p className="subtitle">No requests right now. This list refreshes by itself.</p>
            )}
            <ul className="request-list">
              {available.rides.map((r) => (
                <li key={r.id} className="request-item">
                  <div>
                    <strong>{formatMoney(r.estimatedFare)}</strong> - {r.vehicleTypeName}
                    <div className="subtitle">
                      Pickup {r.distanceToPickupKm} km away
                    </div>
                    <div className="subtitle">
                      {place(r.pickupAddress, r.pickupLat, r.pickupLog)}
                      {" -> "}
                      {place(r.dropoffAddress, r.dropoffLat, r.dropoffLog)}
                    </div>
                  </div>
                  <button type="button" className="submit-button" disabled={busy} onClick={() => handleAccept(r)}>
                    Accept
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
