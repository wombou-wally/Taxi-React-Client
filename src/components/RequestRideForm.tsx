import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import AddressInput from "./AddressInput";
import VehicleOptions from "./VehicleOptions";
import { describeError } from "../lib/errors";
import { formatMoney } from "../lib/format";
import { cancelRide, getMyRides, getRide, requestRide } from "../lib/rides";
import type { Place } from "../lib/maps";
import type { Ride } from "../lib/types";
import type { RouteState } from "../lib/useRoute";
import type { EstimateState } from "../lib/useEstimate";

const POLL_EVERY_MS = 5000;

// A ride that still needs the customer's attention.
function isOpen(ride: Ride): boolean {
  return ride.status === "Requested" || ride.status === "Accepted" || ride.status === "InProgress";
}

type RequestRideFormProps = {
  pickup: Place | null;
  dropOff: Place | null;
  onPickupChange: (place: Place | null) => void;
  onDropOffChange: (place: Place | null) => void;
  routeState: RouteState;
  estimateState: EstimateState;
};

function RequestRideForm({
  pickup,
  dropOff,
  onPickupChange,
  onDropOffChange,
  routeState,
  estimateState,
}: RequestRideFormProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ride, setRide] = useState<Ride | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(true);

  // After a page reload, pick up the ride the customer already has.
  useEffect(() => {
    let active = true;

    async function restore() {
      try {
        const rides = await getMyRides();
        if (active) {
          setRide(rides.find(isOpen) ?? null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) {
          setRestoring(false);
        }
      }
    }

    void restore();
    return () => {
      active = false;
    };
  }, []);

  // While a ride is open, check its status every few seconds
  // (live updates through SignalR can replace this later).
  const openRideId = ride !== null && isOpen(ride) ? ride.id : null;

  useEffect(() => {
    if (openRideId === null) {
      return;
    }

    let active = true;

    const timer = setInterval(async () => {
      try {
        const latest = await getRide(openRideId);
        if (active) {
          setRide(latest);
        }
      } catch (err) {
        console.error(err);
      }
    }, POLL_EVERY_MS);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [openRideId]);

  const bothChosen = pickup !== null && dropOff !== null;
  const route = routeState.route;

  // The chosen vehicle only counts while it is still one of the current options.
  const options = estimateState.estimate !== null ? estimateState.estimate.options : [];
  const selected = options.find((option) => option.vehicleTypeId === selectedId) ?? null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    // Nothing to send yet, or a request is already on its way (double click).
    if (pickup === null || dropOff === null || selected === null || submitting) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const created = await requestRide(pickup, dropOff, selected.vehicleTypeId);
      setRide(created);
    } catch (err) {
      console.error(err);
      setSubmitError(describeError(err, "Could not request the ride."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel() {
    if (ride === null || cancelling) {
      return;
    }

    setCancelling(true);
    setCancelError(null);

    try {
      const cancelled = await cancelRide(ride.id);
      setRide(cancelled);
    } catch (err) {
      console.error(err);
      setCancelError(describeError(err, "Could not cancel the ride."));
    } finally {
      setCancelling(false);
    }
  }

  // Back to an empty form, with the pins and route cleared from the map too.
  function startOver() {
    setRide(null);
    setSelectedId(null);
    setSubmitError(null);
    setCancelError(null);
    onPickupChange(null);
    onDropOffChange(null);
  }

  if (restoring) {
    return <p className="route-hint">Loading...</p>;
  }

  // The customer has a ride: show its progress instead of the form.
  if (ride !== null) {
    const cancelled = ride.status === "Cancelled";
    const completed = ride.status === "Completed";
    const canCancel = ride.status === "Requested" || ride.status === "Accepted";

    return (
      <div className="searching">
        {cancelled && (
          <>
            <h3 className="searching-title">Ride cancelled</h3>
            <p className="route-hint">Your ride was cancelled. You can request another one.</p>
          </>
        )}
        {completed && (
          <>
            <h3 className="searching-title">Ride completed</h3>
            <p className="route-hint">Thanks for riding with us.</p>
          </>
        )}
        {ride.status === "Requested" && (
          <>
            <div className="spinner" aria-hidden="true" />
            <h3 className="searching-title">Looking for a driver...</h3>
            <p className="route-hint">Your ride is requested. Waiting for a driver to accept.</p>
          </>
        )}
        {ride.status === "Accepted" && (
          <>
            <h3 className="searching-title">Driver on the way</h3>
            <p className="route-hint">A driver accepted your ride.</p>
          </>
        )}
        {ride.status === "InProgress" && (
          <>
            <h3 className="searching-title">Ride in progress</h3>
            <p className="route-hint">Enjoy your ride.</p>
          </>
        )}
        <dl className="ride-details">
          <div className="ride-detail">
            <dt>Vehicle</dt>
            <dd>{ride.name}</dd>
          </div>
          <div className="ride-detail">
            <dt>Estimated fare</dt>
            <dd>{formatMoney(ride.estimatedFare)}</dd>
          </div>
          <div className="ride-detail">
            <dt>From</dt>
            <dd>{ride.pickupAddress ?? "Pick-up location"}</dd>
          </div>
          <div className="ride-detail">
            <dt>To</dt>
            <dd>{ride.dropoffAddress ?? "Drop-off location"}</dd>
          </div>
          <div className="ride-detail">
            <dt>Status</dt>
            <dd>{ride.status}</dd>
          </div>
        </dl>
        {cancelError !== null && <p className="error-message">{cancelError}</p>}
        {canCancel && (
          <button
            type="button"
            className="secondary-button"
            onClick={handleCancel}
            disabled={cancelling}
          >
            {cancelling ? "Cancelling..." : "Cancel ride"}
          </button>
        )}
        {(cancelled || completed) && (
          <button type="button" className="submit-button" onClick={startOver}>
            Request another ride
          </button>
        )}
      </div>
    );
  }

  let summary = (
    <p className="route-hint">Choose a pick-up and a drop-off to see your route.</p>
  );

  if (bothChosen && routeState.loading) {
    summary = <p className="route-hint">Finding the best route...</p>;
  } else if (bothChosen && routeState.error) {
    summary = (
      <p className="error-message">
        Could not load the route. Try choosing the places again.
      </p>
    );
  } else if (route !== null) {
    summary = (
      <div className="route-summary">
        <div className="route-summary-item">
          <span className="route-summary-value">
            {route.distanceKm.toFixed(1)} km
          </span>
          <span className="route-summary-label">Distance</span>
        </div>
        <div className="route-summary-item">
          <span className="route-summary-value">
            {Math.max(1, Math.round(route.durationMinutes))} min
          </span>
          <span className="route-summary-label">Drive time</span>
        </div>
      </div>
    );
  } else if (bothChosen) {
    summary = (
      <p className="route-hint">No driving route found between these places.</p>
    );
  }

  let fares = null;

  if (bothChosen) {
    if (estimateState.loading) {
      fares = <p className="route-hint">Getting fares...</p>;
    } else if (estimateState.error !== null) {
      fares = <p className="error-message">{estimateState.error}</p>;
    } else if (estimateState.estimate !== null) {
      fares = (
        <div className="fare-section">
          <h3 className="fare-title">Choose a ride</h3>
          <VehicleOptions
            options={options}
            selectedId={selected !== null ? selected.vehicleTypeId : null}
            onSelect={setSelectedId}
          />
        </div>
      );
    }
  }

  let buttonText = "Request ride";
  if (submitting) {
    buttonText = "Requesting...";
  } else if (selected !== null) {
    buttonText = `Request ${selected.name} - ${formatMoney(selected.estimatedFare)}`;
  }

  return (
    <form onSubmit={handleSubmit}>
      <AddressInput
        id="PickUp"
        label="Pick up"
        onSelect={onPickupChange}
      />
      <AddressInput
        id="DropOff"
        label="Drop off"
        onSelect={onDropOffChange}
      />
      {summary}
      {fares}
      {submitError !== null && <p className="error-message">{submitError}</p>}
      <button
        type="submit"
        className="submit-button"
        disabled={selected === null || submitting}
      >
        {buttonText}
      </button>
    </form>
  );
}

export default RequestRideForm;
