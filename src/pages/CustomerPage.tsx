import { useState } from "react";
import { useAuth } from "../auth/useAuth";
import RequestRideForm from "../components/RequestRideForm";
import RouteMap from "../components/RouteMap";
import { useRoute } from "../lib/useRoute";
import { useEstimate } from "../lib/useEstimate";
import type { Place } from "../lib/maps";
import "./CustomerPage.css";

export default function CustomerPage() {
  const { profile, logout } = useAuth();
  const [pickup, setPickup] = useState<Place | null>(null);
  const [dropOff, setDropOff] = useState<Place | null>(null);
  const routeState = useRoute(pickup, dropOff);
  const estimateState = useEstimate(pickup, dropOff);

  return (
    <div className="customer-page">
      <header className="customer-header">
        <div>
          <h1 className="customer-brand">Taxi</h1>
          <p className="customer-greeting">Hello, {profile?.fullName ?? "there"}</p>
        </div>
        <button type="button" className="logout-button" onClick={logout}>
          Logout
        </button>
      </header>

      <main className="customer-layout">
        <section className="ride-panel">
          <h2 className="ride-panel-title">Where to?</h2>
          <p className="subtitle">Choose where we pick you up and where you are going.</p>
          <RequestRideForm
            pickup={pickup}
            dropOff={dropOff}
            onPickupChange={setPickup}
            onDropOffChange={setDropOff}
            routeState={routeState}
            estimateState={estimateState}
          />
        </section>

        <section className="map-card">
          <RouteMap pickup={pickup} dropOff={dropOff} route={routeState.route} />
        </section>
      </main>
    </div>
  );
}
