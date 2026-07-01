import { apiRequest } from "./api";

declare global {
  interface Window {
    ymaps3?: any;
  }
}

type MapsConfig = {
  yandex_maps_api_key: string;
};

let mapsPromise: Promise<any> | null = null;

export async function loadYandexMaps() {
  if (typeof window === "undefined") {
    throw new Error("Yandex Maps can be loaded only in browser");
  }

  if (window.ymaps3) {
    await window.ymaps3.ready;
    return window.ymaps3;
  }

  if (!mapsPromise) {
    mapsPromise = (async () => {
      const config = await apiRequest<MapsConfig>("/api/maps/config");

      await new Promise<void>((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>("script[data-yandex-maps]");

        if (existing) {
          existing.addEventListener("load", () => resolve(), { once: true });
          existing.addEventListener("error", () => reject(new Error("Failed to load Yandex Maps")), { once: true });
          return;
        }

        const script = document.createElement("script");
        script.src = `https://api-maps.yandex.ru/v3/?apikey=${config.yandex_maps_api_key}&lang=ru_RU`;
        script.async = true;
        script.dataset.yandexMaps = "true";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Yandex Maps"));
        document.head.appendChild(script);
      });

      if (!window.ymaps3) {
        throw new Error("Yandex Maps API is unavailable");
      }

      await window.ymaps3.ready;

      try {
        await window.ymaps3.import?.("@yandex/ymaps3-default-ui-theme");
      } catch {
        // Optional package; map can work without it.
      }

      return window.ymaps3;
    })();
  }

  return mapsPromise;
}

export function parseYandexMapsLink(link: string) {
  try {
    const url = new URL(link);
    const ll = url.searchParams.get("ll");
    if (ll) {
      const [lng, lat] = ll.split(",").map(Number);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        return { lat, lng };
      }
    }
  } catch {
    return null;
  }

  return null;
}
