"use client";

import { useEffect, useRef } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

let googleMapsReady: Promise<void> | undefined;

function loadGoogleMaps(apiKey: string) {
  if (!googleMapsReady) {
    setOptions({ key: apiKey, v: "weekly" });
    googleMapsReady = Promise.all([
      importLibrary("maps"),
      importLibrary("marker"),
    ]).then(() => undefined);
  }

  return googleMapsReady;
}

interface MapComponentProps {
  location: { lat: number; lng: number };
}

export default function MapComponent({ location }: MapComponentProps) {
  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);

  useEffect(() => {
    const initMap = async () => {
      if (!mapsApiKey) return;

      try {
        await loadGoogleMaps(mapsApiKey);
        const { Map: GoogleMap } = await importLibrary("maps");
        const { Marker, Animation } = await importLibrary("marker");

        if (mapRef.current && !mapInstanceRef.current) {
          // Initialize map
          mapInstanceRef.current = new GoogleMap(mapRef.current, {
            center: location,
            zoom: 15,
            mapTypeControl: true,
            streetViewControl: true,
            fullscreenControl: true,
          });

          // Add marker
          markerRef.current = new Marker({
            position: location,
            map: mapInstanceRef.current,
            title: "Your Location",
            animation: Animation.DROP,
          });
        } else if (mapInstanceRef.current && markerRef.current) {
          // Update existing map and marker
          mapInstanceRef.current.setCenter(location);
          markerRef.current.setPosition(location);
        }
      } catch (error) {
        console.error("Error loading Google Maps:", error);
      }
    };

    initMap();
  }, [location, mapsApiKey]);

  return (
    <div
      ref={mapRef}
      className="w-full h-96 rounded-lg border-2 border-gray-200"
      style={{ minHeight: "400px" }}
    >
      {!mapsApiKey && (
        <div className="flex h-full items-center justify-center rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-600">
          Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to display the map.
        </div>
      )}
    </div>
  );
}
