export interface Place {
  label: string;
  latitude: number;
  longitude: number;
  id:string;
}

// Only the parts of Mapbox's response that we actually use.
interface GeocodeFeature {
  properties: {
    full_address: string;
    mapbox_id : string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
}

interface GeocodeResponse {
  features: GeocodeFeature[];
}

export async function searchAddress(text: string): Promise<Place[]> {
  if (text.trim().length < 3) {
    return [];
  }

  const loc = encodeURIComponent(text);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const url = `https://api.mapbox.com/search/geocode/v6/forward?q=${loc}&autocomplete=true&country=ca&proximity=-65.46,47.03&limit=5&access_token=${token}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Address search failed: " + response.status);
  }

  const data: GeocodeResponse = await response.json();

  return data.features.map((feature) => ({
    label: feature.properties.full_address,
    latitude: feature.properties.coordinates.latitude,
    longitude: feature.properties.coordinates.longitude,
    id:feature.properties.mapbox_id,
  }));
}

export interface RouteGeometry {
  type: "LineString";
  coordinates: [number, number][];
}

export interface Route {
  distanceKm: number;
  durationMinutes: number;
  geometry: RouteGeometry;
}

// Only the parts of Mapbox's Directions response that we actually use.
interface DirectionsResponse {
  routes: {
    distance: number; // metres
    duration: number; // seconds
    geometry: RouteGeometry;
  }[];
}

// Driving route between two places. Returns null when Mapbox finds no route.
export async function getRoute(from: Place, to: Place): Promise<Route | null> {
  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const coords = `${from.longitude},${from.latitude};${to.longitude},${to.latitude}`;
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?geometries=geojson&overview=full&access_token=${token}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Route request failed: " + response.status);
  }

  const data: DirectionsResponse = await response.json();
  if (data.routes.length === 0) {
    return null;
  }

  const best = data.routes[0];
  return {
    distanceKm: best.distance / 1000,
    durationMinutes: best.duration / 60,
    geometry: best.geometry,
  };
}
