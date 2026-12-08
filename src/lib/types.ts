export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
}

export interface Profile {
  email: string | null;
  fullName: string | null;
  role: string;
}

export interface Ride {
  id: number;
  vehicleTypeId: number;
  estimatedFare: number;
  status: string;
  name: string;
  requestedAt: string;
  pickupLat: number;
  pickupLog: number;
  dropoffLat: number;
  dropoffLog: number;
  finalFare: number | null;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  cancelReason: string | null;
  pickupAddress: string | null;
  dropoffAddress: string | null;
}

export interface EstimateOption {
  vehicleTypeId: number;
  name: string;
  seats: number;
  estimatedFare: number;
}

export interface EstimateResponse {
  straightLineKm: number;
  estimatedMinutes: number;
  options: EstimateOption[];
}

export interface DriverVehicle {
  id: number;
  model: string;
  plateNumber: string;
  insuranceNumber: string;
  insuranceExpiryDate: string;
  vehicleTypeId: number;
}

export interface DriverAvailability {
  isOnline: boolean;
  vehicleId: number | null;
}

export interface AvailableRide {
  id: number;
  vehicleTypeName: string;
  pickupLat: number;
  pickupLog: number;
  dropoffLat: number;
  dropoffLog: number;
  estimatedFare: number;
  distanceToPickupKm: number;
  requestedAt: string;
  // Present when the API sends the address strings.
  pickupAddress?: string | null;
  dropoffAddress?: string | null;
}

export interface PendingDriver {
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  licenceNumber: string;
  registeredAt: string;
}

export interface DriverStatus {
  userId: number;
  status: string;
}
