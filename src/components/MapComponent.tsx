"use client";

import { useEffect, useRef } from "react";
import { Loader } from "@googlemaps/js-api-loader";

interface MapComponentProps {
  location: { lat: number; lng: number };
}

export default function MapComponent({ location }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);

  useEffect(() => {
    const initMap = async () => {
      const loader = new Loader({
        apiKey: "AIzaSyDiNXjmUos5OzmmXeO305-5RykmHADgwjA",
        version: "weekly",
        libraries: ["places"],
      });

      try {
        const google = await loader.load();

        if (mapRef.current && !mapInstanceRef.current) {
          // Initialize map
          mapInstanceRef.current = new google.maps.Map(mapRef.current, {
            center: location,
            zoom: 15,
            mapTypeControl: true,
            streetViewControl: true,
            fullscreenControl: true,
          });

          // Add marker
          markerRef.current = new google.maps.Marker({
            position: location,
            map: mapInstanceRef.current,
            title: "Your Location",
            animation: google.maps.Animation.DROP,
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
  }, [location]);

  return (
    <div
      ref={mapRef}
      className="w-full h-96 rounded-lg border-2 border-gray-200"
      style={{ minHeight: "400px" }}
    />
  );
}
