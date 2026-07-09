import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Navigation } from "lucide-react";

import { YandexMap } from "../shared/YandexMap";
import { useAuth } from "../../contexts/AuthContext";
import { createEmployerLocation, getEmployerProfile, updateEmployerLocation } from "../../features/employer/api";
import { writeCachedEmployerProfile } from "../../features/employer/profileStorage";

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
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  document.title = isCreateMode ? "GIGO - Новая точка" : "GIGO - Редактирование точки";

  useEffect(() => {
    if (!isCreateMode && !existingLocation) {
      navigate("/employer/profile", { replace: true });
    }
  }, [existingLocation, isCreateMode, navigate]);

  const updateField = (field: "name" | "address", value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formError) {
      setFormError(null);
    }
  };

  const handleSubmit = () => {
    void (async () => {
    if (!formData.name.trim()) {
      setFormError("Заполните название точки");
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
        address: formData.address.trim() || existingLocation?.address || formData.name.trim(),
        latitude: selectedCoordinates?.[1] ?? existingLocation?.lat ?? 55.7558,
        longitude: selectedCoordinates?.[0] ?? existingLocation?.lng ?? 37.6176,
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
                ? "Добавьте название новой точки компании"
                : "Обновите название точки"}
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
                Укажите название точки. Адрес можно будет добавить позже.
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
                  Пока используется базовая точка на карте. Точный адрес добавим отдельно.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs text-[#047857]">
                <Navigation className="h-3.5 w-3.5" />
                Точка сохранится без адреса
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#E5E7EB]">
              <YandexMap
                center={selectedCoordinates ?? [37.6176, 55.7558]}
                zoom={selectedCoordinates ? 16 : 11}
                heightClassName="h-72"
              />
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              Сейчас для точки достаточно названия. Адресное поле убрано из формы создания.
            </div>
          </div>

        </div>
      </div>

      <div className="sticky bottom-0 border-t border-border bg-card px-6 py-4">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex h-14 w-full items-center justify-center rounded-2xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-[0_16px_32px_rgba(20,184,166,0.28)] transition-all hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
        >
          {isSubmitting ? "Сохраняем..." : isCreateMode ? "Создать точку" : "Сохранить изменения"}
        </button>
      </div>
    </div>
  );
}