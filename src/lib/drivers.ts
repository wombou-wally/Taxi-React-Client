import { apiFetch } from "./api";
import type {
  DriverAvailability,
  DriverStatus,
  DriverVehicle,
  PendingDriver,
} from "./types";

// ---- Driver (role Driver) ----

// The logged-in driver's vehicles.
export function listMyVehicles(): Promise<DriverVehicle[]> {
  return apiFetch<DriverVehicle[]>("/api/driver/vehicle");
}

// Puts the driver online with one of their vehicles.
// 403: not approved yet. 404: vehicle not found. 409: the vehicle's insurance has expired.
export function goOnline(vehicleId: number): Promise<DriverAvailability> {
  return apiFetch<DriverAvailability>("/api/drivers/online", {
    method: "POST",
    body: { vehicleId },
  });
}

// 409 while the driver still has an accepted or in-progress ride.
export function goOffline(): Promise<DriverAvailability> {
  return apiFetch<DriverAvailability>("/api/drivers/offline", { method: "POST" });
}

// Tells the API where the online driver is (answers 204, no body).
export function updateLocation(latitude: number, longitude: number): Promise<void> {
  return apiFetch<void>("/api/drivers/location", {
    method: "PUT",
    body: { latitude, longitude },
  });
}

// ---- Admin (role Admin) ----

// Drivers waiting for approval, oldest registration first.
export function getPendingDrivers(): Promise<PendingDriver[]> {
  return apiFetch<PendingDriver[]>("/api/drivers/pending");
}

// 409 when the driver is no longer pending.
export function approveDriver(userId: number): Promise<DriverStatus> {
  return apiFetch<DriverStatus>(`/api/drivers/approve/${userId}`, { method: "POST" });
}

export function rejectDriver(userId: number): Promise<DriverStatus> {
  return apiFetch<DriverStatus>(`/api/drivers/reject/${userId}`, { method: "POST" });
}
