import { useEffect, useRef, useState } from "react";
import { Loader2, Navigation } from "lucide-react";

import { loadYandexMaps } from "../../lib/yandexMaps";

type MapPoint = {
  id: number | string;
  title: string;
  company?: string;
  rate?: number;
  duration?: number;
  lat: number;
  lng: number;
  urgent?: boolean;
};

type YandexMapProps = {
  points: MapPoint[];
  selectedPointId?: number | string | null;
  onPointClick?: (point: MapPoint) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
  showUserLocation?: boolean;
  heightClassName?: string;
  editablePin?: [number, number] | null;
  onEditablePinChange?: (coords: [number, number]) => void;
};

export function YandexMap({
  points,
  selectedPointId,
  onPointClick,
  center = [37.6176, 55.7558],
  zoom = 13,
  className = "",
  showUserLocation = false,
  heightClassName = "h-full",
  editablePin = null,
  onEditablePinChange,
}: YandexMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const userMarkerRef = useRef<any | null>(null);
  const editMarkerRef = useRef<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debugMessage, setDebugMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const initMap = async () => {
      if (!containerRef.current) return;

      try {
        setError(null);
        const ymaps3 = await loadYandexMaps();
        const { YMap, YMapMarker } = ymaps3;

        const YMapDefaultSchemeLayer = ymaps3.YMapDefaultSchemeLayer;
        const YMapDefaultFeaturesLayer = ymaps3.YMapDefaultFeaturesLayer;

        if (!YMap || !YMapMarker || !YMapDefaultSchemeLayer || !YMapDefaultFeaturesLayer) {
          throw new Error("Yandex Maps modules are not available");
        }

        if (!mounted || !containerRef.current) return;

        const map = new YMap(
          containerRef.current,
          {
            location: {
              center,
              zoom,
            },
            behaviors: ["drag", "pinchZoom", "doubleClick", "mouseRotate", "mouseTilt"],
          },
          [
            new YMapDefaultSchemeLayer({}),
            new YMapDefaultFeaturesLayer({}),
          ],
        );

        if (onEditablePinChange) {
          map.events?.add("click", (object: any, event: any) => {
            const coords = event?.coordinates as [number, number] | undefined;
            if (coords) {
              onEditablePinChange(coords);
            }
          });
        }

        mapRef.current = { map, YMapMarker };
        setIsLoading(false);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown map error";
        setDebugMessage(message);
        setError("Не удалось загрузить карту");
        setIsLoading(false);
      }
    };

    void initMap();

    return () => {
      mounted = false;
      markersRef.current.forEach((marker) => marker?.destroy?.());
      userMarkerRef.current?.destroy?.();
      editMarkerRef.current?.destroy?.();
      mapRef.current?.map?.destroy?.();
      markersRef.current = [];
      userMarkerRef.current = null;
      editMarkerRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach((marker) => marker?.destroy?.());
    markersRef.current = [];

    const { map, YMapMarker } = mapRef.current;

    points.forEach((point) => {
      const isSelected = selectedPointId === point.id;

      const markerElement = document.createElement("button");
      markerElement.type = "button";
      markerElement.className = "relative -translate-x-1/2 -translate-y-full bg-transparent border-0 p-0";
      markerElement.innerHTML = `
        <div style="
          width: ${isSelected ? 56 : 48}px;
          height: ${isSelected ? 56 : 48}px;
          border-radius: 9999px;
          background: ${point.urgent ? "linear-gradient(135deg, #ef4444, #dc2626)" : "linear-gradient(135deg, #ff6b00, #ff8533)"};
          box-shadow: 0 10px 24px rgba(15, 23, 42, 0.25);
          border: 4px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: ${isSelected ? 22 : 20}px;
          transform: ${isSelected ? "scale(1.08)" : "scale(1)"};
          transition: transform 0.2s ease;
        ">
          📍
        </div>
        ${point.urgent ? '<div style="position:absolute;top:-2px;right:-2px;width:14px;height:14px;background:#ef4444;border:2px solid white;border-radius:9999px"></div>' : ""}
      `;

      markerElement.addEventListener("click", () => onPointClick?.(point));

      const marker = new YMapMarker(
        {
          coordinates: [point.lng, point.lat],
        },
        markerElement,
      );

      map.addChild(marker);
      markersRef.current.push(marker);
    });
  }, [points, selectedPointId, onPointClick]);

  useEffect(() => {
    if (!mapRef.current || !showUserLocation || !navigator.geolocation) return;

    const { map, YMapMarker } = mapRef.current;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const coords: [number, number] = [position.coords.longitude, position.coords.latitude];

        userMarkerRef.current?.destroy?.();

        const markerElement = document.createElement("div");
        markerElement.className = "-translate-x-1/2 -translate-y-1/2";
        markerElement.innerHTML = `
          <div style="width:20px;height:20px;border-radius:9999px;background:#2563eb;border:4px solid white;box-shadow:0 0 0 8px rgba(37, 99, 235, 0.18)"></div>
        `;

        const marker = new YMapMarker({ coordinates: coords }, markerElement);
        map.addChild(marker);
        userMarkerRef.current = marker;
      },
      undefined,
      { enableHighAccuracy: true },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [showUserLocation]);

  useEffect(() => {
    if (!mapRef.current || !editablePin) return;

    const { map, YMapMarker } = mapRef.current;
    editMarkerRef.current?.destroy?.();

    const markerElement = document.createElement("div");
    markerElement.className = "-translate-x-1/2 -translate-y-full";
    markerElement.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
        <div style="padding:6px 10px;background:white;border-radius:9999px;box-shadow:0 8px 20px rgba(15,23,42,.15);font-size:12px;white-space:nowrap;">Точная точка смены</div>
        <div style="width:22px;height:22px;border-radius:9999px;background:#0f172a;border:4px solid white;box-shadow:0 10px 24px rgba(15, 23, 42, 0.25)"></div>
      </div>
    `;

    const marker = new YMapMarker({ coordinates: editablePin }, markerElement);
    map.addChild(marker);
    editMarkerRef.current = marker;
    map.update({ location: { center: editablePin, zoom: 16 } });
  }, [editablePin]);

  return (
    <div className={`relative overflow-hidden rounded-[28px] bg-muted ${heightClassName} ${className}`}>
      <div ref={containerRef} className="h-full w-full" />

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/75 backdrop-blur-sm">
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-lg">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span className="text-sm">Загружаем карту…</span>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 p-4 text-center">
          <div>
            <p className="text-sm text-destructive">{error}</p>
            <p className="mt-2 text-xs text-muted-foreground">Проверьте подключение ключа Яндекс Карт</p>
            {debugMessage && (
              <p className="mt-2 text-[11px] text-muted-foreground">{debugMessage}</p>
            )}
          </div>
        </div>
      )}

      {showUserLocation && !isLoading && !error && (
        <div className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-2 shadow-lg backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs text-foreground">
            <Navigation className="h-3.5 w-3.5 text-primary" />
            Ваша геопозиция
          </div>
        </div>
      )}
    </div>
  );
}
