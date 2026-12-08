import { apiFetch } from "./api";
import type { Place } from "./maps";
import type { AvailableRide, Ride } from "./types";

// ---- Customer ----

// Asks the API to create a ride and returns the created ride.
// On failure apiFetch throws an ApiError carrying the API's message:
// 400 (bad trip), 401 (not logged in), 403 (not a customer), 409 (already has an active ride).
export function requestRide(
  pickup: Place,
  dropOff: Place,
  vehicleTypeId: number,
): Promise<Ride> {
  return apiFetch<Ride>("/api/rides", {
    method: "POST",
    body: {
      pickupLat: pickup.latitude,
      pickupLog: pickup.longitude,
      dropoffLat: dropOff.latitude,
      dropoffLog: dropOff.longitude,
      vehicleTypeId,
      pickupAddress: pickup.label,
      dropoffAddress: dropOff.label,
    },
  });
}

// Cancels the customer's own ride and returns it with its new status.
// Only allowed while the ride is Requested or Accepted: otherwise the API answers
// 409 ("Ride cannot be cancelled") or 404 ("Ride not found").
export function cancelRide(rideId: number): Promise<Ride> {
  return apiFetch<Ride>(`/api/rides/${rideId}/cancel`, { method: "POST" });
}

// One ride the logged-in user is allowed to see (used to follow a ride's status).
export function getRide(rideId: number): Promise<Ride> {
  return apiFetch<Ride>(`/api/rides/${rideId}`);
}

// ---- Driver ----

// The rides the logged-in user can see, newest first (a driver sees the rides they accepted).
export function getMyRides(limit = 20): Promise<Ride[]> {
  return apiFetch<Ride[]>(`/api/rides?limit=${limit}`);
}

// Open requests within 10 km of the online driver, nearest first.
// 403: not approved. 409: go online / share your location / select a vehicle first.
export function getAvailableRides(): Promise<AvailableRide[]> {
  return apiFetch<AvailableRide[]>("/api/rides/available");
}

// 409 when another driver was faster ("Ride is no longer available")
// or the driver already has an active ride.
export function acceptRide(rideId: number): Promise<Ride> {
  return apiFetch<Ride>(`/api/rides/${rideId}/accept`, { method: "POST" });
}

export function startRide(rideId: number): Promise<Ride> {
  return apiFetch<Ride>(`/api/rides/${rideId}/start`, { method: "POST" });
}

export function completeRide(rideId: number): Promise<Ride> {
  return apiFetch<Ride>(`/api/rides/${rideId}/complete`, { method: "POST" });
}

// The driver drops an accepted ride: it goes back to Requested for other drivers (204, no body).
export function driverCancelRide(rideId: number): Promise<void> {
  return apiFetch<void>(`/api/rides/${rideId}/driver-cancel`, { method: "POST" });
}
