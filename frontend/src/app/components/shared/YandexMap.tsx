import { useTheme } from "../../contexts/ThemeContext";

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

function buildMapSrc(center: [number, number], zoom: number, theme: "light" | "dark") {
  const params = new URLSearchParams({
    ll: `${center[0]},${center[1]}`,
    z: String(zoom),
    pt: `${center[0]},${center[1]},pm2rdm`,
    theme,
  });

  return `https://yandex.ru/map-widget/v1/?${params.toString()}`;
}

export function YandexMap({
  center = [37.6176, 55.7558],
  zoom = 14,
  className = "",
  heightClassName = "h-full",
}: YandexMapProps) {
  const { theme } = useTheme();
  const mapSrc = buildMapSrc(center, zoom, theme);

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-slate-950 ${heightClassName} ${className}`}>
      <iframe
        title="Яндекс Карта"
        src={mapSrc}
        className="h-full w-full border-0"
        loading="lazy"
        allowFullScreen
      />
    </div>
  );
}
