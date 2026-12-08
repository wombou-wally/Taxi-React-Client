import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { Place, Route } from "../lib/maps";

// Centre of Miramichi, shown until the user picks a place.
const DEFAULT_CENTER: [number, number] = [-65.46, 47.03];
const ROUTE_SOURCE = "route";
const ROUTE_LAYER = "route-line";

type RouteMapProps = {
  pickup: Place | null;
  dropOff: Place | null;
  route: Route | null;
};

function RouteMap({ pickup, dropOff, route }: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // 1. Create the map once.
  useEffect(() => {
    if (containerRef.current === null) {
      return;
    }

    const map = new mapboxgl.Map({
      accessToken: import.meta.env.VITE_MAPBOX_TOKEN,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: DEFAULT_CENTER,
      zoom: 11,
    });
    map.addControl(new mapboxgl.NavigationControl(), "top-right");
    map.on("load", () => setMapReady(true));
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  // 2. Pickup (green) and drop-off (red) pins, and move the camera to them.
  useEffect(() => {
    const map = mapRef.current;
    if (map === null) {
      return;
    }

    const markers: mapboxgl.Marker[] = [];

    if (pickup !== null) {
      markers.push(
        new mapboxgl.Marker({ color: "#16a34a" })
          .setLngLat([pickup.longitude, pickup.latitude])
          .addTo(map),
      );
    }
    if (dropOff !== null) {
      markers.push(
        new mapboxgl.Marker({ color: "#dc2626" })
          .setLngLat([dropOff.longitude, dropOff.latitude])
          .addTo(map),
      );
    }

    if (pickup !== null && dropOff !== null) {
      const bounds = new mapboxgl.LngLatBounds();
      bounds.extend([pickup.longitude, pickup.latitude]);
      bounds.extend([dropOff.longitude, dropOff.latitude]);
      map.fitBounds(bounds, { padding: 80, maxZoom: 15 });
    } else {
      const only = pickup ?? dropOff;
      if (only !== null) {
        map.flyTo({ center: [only.longitude, only.latitude], zoom: 14 });
      }
    }

    return () => {
      markers.forEach((marker) => marker.remove());
    };
  }, [pickup, dropOff]);

  // 3. The route line, drawn once the map style has loaded.
  useEffect(() => {
    const map = mapRef.current;
    if (map === null || !mapReady) {
      return;
    }

    const source = map.getSource<mapboxgl.GeoJSONSource>(ROUTE_SOURCE);

    if (route === null) {
      if (map.getLayer(ROUTE_LAYER)) {
        map.removeLayer(ROUTE_LAYER);
      }
      if (source) {
        map.removeSource(ROUTE_SOURCE);
      }
      return;
    }

    const data = {
      type: "Feature" as const,
      properties: {},
      geometry: route.geometry,
    };

    if (source) {
      source.setData(data);
    } else {
      map.addSource(ROUTE_SOURCE, { type: "geojson", data });
      map.addLayer({
        id: ROUTE_LAYER,
        type: "line",
        source: ROUTE_SOURCE,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#1f2937", "line-width": 5 },
      });
    }

    const bounds = new mapboxgl.LngLatBounds();
    route.geometry.coordinates.forEach((point) => bounds.extend(point));
    map.fitBounds(bounds, { padding: 80, maxZoom: 15 });
  }, [route, mapReady]);

  return <div ref={containerRef} className="map-container" />;
}

export default RouteMap;
