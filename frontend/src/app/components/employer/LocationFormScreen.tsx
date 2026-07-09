import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Navigation, Search, X } from "lucide-react";

import { YandexMap } from "../shared/YandexMap";
import { loadYandexMaps } from "../../lib/yandexMaps";
import { apiRequest } from "../../lib/api";
import { useAuth } from "../../contexts/AuthContext";
import { createEmployerLocation, getEmployerProfile, updateEmployerLocation } from "../../features/employer/api";
import { writeCachedEmployerProfile } from "../../features/employer/profileStorage";

type LocationSuggestion = {
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
};

const mockLocations = [
  { id: 1, name: "Coffee Lab Тверская", address: "ул. Тверская, 12", lat: 55.7654, lng: 37.6058 },
  { id: 2, name: "Coffee Lab Кутузовский", address: "Кутузовский пр-т, 48", lat: 55.7387, lng: 37.5309 },
  { id: 3, name: "Coffee Lab Мира", address: "пр-т Мира, 102", lat: 55.8104, lng: 37.6368 },
];

export function LocationFormScreen() {
  const navigate = useNavigate();
  const { locationId } = useParams();
  const { session } = useAuth();
  const isCreateMode = locationId === "new";
  const existingLocation = useMemo(
    () => mockLocations.find((location) => String(location.id) === locationId) ?? null,
    [locationId],
  );

  const [formData, setFormData] = useState({
    name: existingLocation?.name ?? "",
    address: existingLocation?.address ?? "",
  });
  const [selectedCoordinates, setSelectedCoordinates] = useState<[number, number] | null>(
    existingLocation ? [existingLocation.lng, existingLocation.lat] : null,
  );
  const [addressSuggestions, setAddressSuggestions] = useState<LocationSuggestion[]>([]);
  const [isSuggestingAddress, setIsSuggestingAddress] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function fetchDatanewtonSuggestions(address: string) {
    const config = await apiRequest<{ provider: string; api_key: string }>(
      `/api/address-suggestions?query=${encodeURIComponent(address)}`,
    );

    const url = new URL("https://suggestions.datanewton.ru/suggestions/api/4_1/rs/suggest/address");
    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Token ${config.api_key}`,
      },
      body: JSON.stringify({
        query: address,
        count: 6,
        locations: [{ city: "Москва" }],
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to load Datanewton suggestions");
    }

    const data = await response.json();
    return (data.suggestions ?? []).map((item: any) => ({
      title: item.value ?? item.unrestricted_value ?? "Адрес",
      subtitle: item.data?.street_with_type ?? item.data?.city ?? "",
      lat: Number(item.data?.geo_lat ?? 55.7558),
      lng: Number(item.data?.geo_lon ?? 37.6176),
    }));
  }

  document.title = isCreateMode ? "GIGO - Новая точка" : "GIGO - Редактирование точки";

  useEffect(() => {
    if (!isCreateMode && !existingLocation) {
      navigate("/employer/profile", { replace: true });
    }
  }, [existingLocation, isCreateMode, navigate]);

  useEffect(() => {
    if (formData.address.trim().length < 3) {
      setAddressSuggestions([]);
      setSuggestionError(null);
      return;
    }

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        setIsSuggestingAddress(true);
        setSuggestionError(null);

        let suggestions: LocationSuggestion[] = [];

        try {
          suggestions = await fetchDatanewtonSuggestions(formData.address);
        } catch {
          const ymaps3 = await loadYandexMaps();
          const geocoderPackage = await ymaps3.import?.("@yandex/ymaps3-geocoder");
          const YMapGeocoder = geocoderPackage?.YMapGeocoder;

          if (!YMapGeocoder) {
            throw new Error("Yandex geocoder is unavailable");
          }

          const geocoder = new YMapGeocoder();
          const result = await geocoder.suggest({
            text: `Москва, ${formData.address}`,
            types: ["geo"],
          });

          suggestions = (result?.items ?? []).slice(0, 6).map((item: any) => ({
            title: item.title?.text ?? item.displayName ?? item.name ?? "Адрес",
            subtitle: item.subtitle?.text ?? item.description ?? "",
            lat: item.geometry?.coordinates?.[1] ?? item.coordinates?.[1] ?? 55.7558,
            lng: item.geometry?.coordinates?.[0] ?? item.coordinates?.[0] ?? 37.6176,
          }));
        }

        if (cancelled) return;

        setAddressSuggestions(suggestions);
      } catch {
        if (!cancelled) {
          setSuggestionError("Не удалось загрузить подсказки адреса");
        }
      } finally {
        if (!cancelled) {
          setIsSuggestingAddress(false);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [formData.address]);

  const updateField = (field: "name" | "address", value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formError) {
      setFormError(null);
    }
  };

  const clearAddress = () => {
    setFormData((prev) => ({ ...prev, address: "" }));
    setAddressSuggestions([]);
    setSuggestionError(null);
    setSelectedCoordinates(null);
  };

  const applySuggestion = (suggestion: LocationSuggestion) => {
    setFormData((prev) => ({
      ...prev,
      address: [suggestion.title, suggestion.subtitle].filter(Boolean).join(", "),
    }));
    setSelectedCoordinates([suggestion.lng, suggestion.lat]);
    setAddressSuggestions([]);
    setSuggestionError(null);
    setFormError(null);
  };

  const handleSubmit = () => {
    void (async () => {
    if (!formData.name.trim() || !formData.address.trim()) {
      setFormError("Заполните название точки и адрес");
      return;
    }

    if (!selectedCoordinates) {
      setFormError("Выберите адрес из подсказок, чтобы сохранить точную точку");
      return;
    }

    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError(null);

      const payload = {
        name: formData.name,
        address: formData.address,
        latitude: selectedCoordinates[1],
        longitude: selectedCoordinates[0],
      };

      if (isCreateMode) {
        await createEmployerLocation(session.user.id, payload);
      } else if (locationId) {
        await updateEmployerLocation(session.user.id, Number(locationId), payload);
      }

      const refreshedProfile = await getEmployerProfile(session.user.id);
      writeCachedEmployerProfile(refreshedProfile);
      navigate("/employer/profile");
    } catch {
      setFormError("Не удалось сохранить точку. Попробуйте ещё раз.");
    } finally {
      setIsSubmitting(false);
    }
    })();
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 border-b border-border bg-card px-6 pb-4 pt-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/employer/profile")}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-xl">
              {isCreateMode ? "Новая точка" : "Редактирование точки"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isCreateMode
                ? "Добавьте адрес и название новой точки компании"
                : "Обновите данные точки и проверьте адрес на карте"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-32">
        <div className="space-y-6 px-6 py-6">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
            <div className="mb-4">
              <h2 className="text-lg">Данные точки</h2>
              <p className="text-sm text-muted-foreground">
                Используйте подсказки адреса, чтобы быстрее заполнить карточку точки.
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Название точки</span>
                <input
                  value={formData.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Например, Coffee Lab Патриаршие"
                  className="h-12 w-full rounded-2xl border border-border bg-input-background px-4 outline-none"
                />
              </label>

              <div>
                <span className="mb-1 block text-muted-foreground">Адрес</span>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={formData.address}
                    onChange={(event) => updateField("address", event.target.value)}
                    placeholder="Начните вводить адрес точки"
                    className="h-12 w-full rounded-2xl border border-border bg-input-background pl-11 pr-11 outline-none"
                  />
                  {formData.address && (
                    <button
                      type="button"
                      onClick={clearAddress}
                      className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground"
                      aria-label="Очистить адрес"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="mt-2 min-h-5 text-xs text-muted-foreground">
                  {isSuggestingAddress
                    ? "Ищем подходящие адреса..."
                    : "Выберите готовую подсказку, чтобы сохранить точное расположение точки."}
                </div>

                {(addressSuggestions.length > 0 || suggestionError) && (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-card">
                    {suggestionError ? (
                      <div className="px-4 py-3 text-sm text-[#B91C1C]">{suggestionError}</div>
                    ) : (
                      addressSuggestions.map((suggestion, index) => (
                        <button
                          key={`${suggestion.title}-${index}`}
                          type="button"
                          onClick={() => applySuggestion(suggestion)}
                          className="flex w-full items-start gap-3 border-b border-[#F3F4F6] px-4 py-3 text-left last:border-b-0 hover:bg-muted/40"
                        >
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                          <div>
                            <div className="text-sm font-medium">{suggestion.title}</div>
                            {suggestion.subtitle && (
                              <div className="text-xs text-muted-foreground">{suggestion.subtitle}</div>
                            )}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {formError && (
                <div className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
                  {formError}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg">Точка на карте</h2>
                <p className="text-sm text-muted-foreground">
                  После выбора подсказки адрес автоматически привязывается к карте.
                </p>
              </div>
              {selectedCoordinates && (
                <div className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs text-[#047857]">
                  <Navigation className="h-3.5 w-3.5" />
                  Точка выбрана
                </div>
              )}
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#E5E7EB]">
              <YandexMap
                center={selectedCoordinates ?? [37.6176, 55.7558]}
                zoom={selectedCoordinates ? 16 : 11}
                heightClassName="h-72"
              />
            </div>

            {!selectedCoordinates && (
              <div className="mt-3 flex items-start gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                Выберите один из предложенных адресов, чтобы на карте открылась нужная точка.
              </div>
            )}
          </div>

        </div>
      </div>

      <div className="sticky bottom-0 border-t border-border bg-card px-6 py-4">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full rounded-2xl bg-[#111827] px-4 py-3 text-sm text-white disabled:opacity-60"
        >
          {isSubmitting ? "Сохраняем..." : isCreateMode ? "Создать точку" : "Сохранить изменения"}
        </button>
      </div>
    </div>
  );
}