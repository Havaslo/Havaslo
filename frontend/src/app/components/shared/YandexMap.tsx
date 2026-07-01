import { ExternalLink, MapPin, Navigation } from "lucide-react";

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

function getStaticMapUrl(center: [number, number], points: MapPoint[], editablePin?: [number, number] | null) {
  const markers = [
    ...points.map((point) => `${point.lng},${point.lat},pm2orgm`),
    ...(editablePin ? [`${editablePin[0]},${editablePin[1]},pm2bkdm`] : []),
  ].join("~");

  const params = new URLSearchParams({
    ll: `${center[0]},${center[1]}`,
    z: "14",
    l: "map",
    size: "650,520",
  });

  if (markers) {
    params.set("pt", markers);
  }

  return `https://static-maps.yandex.ru/1.x/?${params.toString()}`;
}

export function YandexMap({
  points,
  selectedPointId,
  onPointClick,
  center = [37.6176, 55.7558],
  className = "",
  showUserLocation = false,
  heightClassName = "h-full",
  editablePin = null,
}: YandexMapProps) {
  const staticMapUrl = getStaticMapUrl(center, points, editablePin);
  const selectedPoint = points.find((point) => point.id === selectedPointId) ?? null;

  return (
    <div className={`relative overflow-hidden rounded-[28px] bg-slate-100 ${heightClassName} ${className}`}>
      <img
        src={staticMapUrl}
        alt="Яндекс Карта"
        className="h-full w-full object-cover"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/10" />

      <div className="absolute left-4 right-4 top-4 flex items-start justify-between gap-3">
        <div className="rounded-2xl bg-white/92 px-4 py-3 shadow-lg backdrop-blur-sm">
          <div className="text-xs text-muted-foreground">Яндекс Карта</div>
          <div className="mt-1 text-sm">
            {editablePin ? "Точка смены выбрана на карте" : `Показано смен: ${points.length}`}
          </div>
        </div>

        <a
          href={`https://yandex.ru/maps/?ll=${center[0]},${center[1]}&z=14`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-full bg-white/92 px-4 py-3 text-sm shadow-lg backdrop-blur-sm"
        >
          Открыть
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      <div className="absolute bottom-4 left-4 right-4 space-y-3">
        {selectedPoint && (
          <div className="rounded-3xl bg-white/95 p-4 shadow-2xl backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-base">{selectedPoint.title}</div>
                {selectedPoint.company && (
                  <div className="mt-1 text-sm text-muted-foreground">{selectedPoint.company}</div>
                )}
                {(selectedPoint.rate || selectedPoint.duration) && (
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {selectedPoint.rate && <span>{selectedPoint.rate} ₽/час</span>}
                    {selectedPoint.duration && <span>• {selectedPoint.duration} ч</span>}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {points.length > 0 && !editablePin && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {points.slice(0, 6).map((point) => {
              const isSelected = selectedPointId === point.id;

              return (
                <button
                  key={point.id}
                  type="button"
                  onClick={() => onPointClick?.(point)}
                  className={`flex min-w-fit items-center gap-2 rounded-full px-4 py-2 text-sm shadow-md backdrop-blur-sm transition-all ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-white/92 text-foreground"
                  }`}
                >
                  <MapPin className="h-4 w-4" />
                  {point.title}
                </button>
              );
            })}
          </div>
        )}

        {showUserLocation && (
          <div className="ml-auto w-fit rounded-full bg-white/92 px-3 py-2 text-xs shadow-lg backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <Navigation className="h-3.5 w-3.5 text-primary" />
              Геопозиция рядом
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
