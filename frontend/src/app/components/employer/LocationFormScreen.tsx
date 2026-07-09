import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { createEmployerLocation, getEmployerProfile, updateEmployerLocation } from "../../features/employer/api";
import { writeCachedEmployerProfile } from "../../features/employer/profileStorage";

export function LocationFormScreen() {
  const navigate = useNavigate();
  const { locationId } = useParams();
  const { session } = useAuth();
  const isCreateMode = locationId === "new";
  const [existingLocation, setExistingLocation] = useState<{
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(!isCreateMode);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  document.title = isCreateMode ? "GIGO - Новая точка" : "GIGO - Редактирование точки";

  useEffect(() => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    if (isCreateMode) {
      return;
    }

    let isCancelled = false;

    const loadLocation = async () => {
      try {
        setIsLoading(true);
        setFormError(null);
        const profile = await getEmployerProfile(session.user.id);
        if (isCancelled) {
          return;
        }

        writeCachedEmployerProfile(profile);
        const location = profile.locations.find((item) => String(item.id) === locationId) ?? null;

        if (!location) {
          navigate("/employer/profile", { replace: true });
          return;
        }

        setExistingLocation(location);
        setFormData({
          name: location.name,
          address: location.address,
        });
      } catch {
        if (!isCancelled) {
          setFormError("Не удалось загрузить точку. Попробуйте ещё раз.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadLocation();

    return () => {
      isCancelled = true;
    };
  }, [isCreateMode, locationId, navigate, session]);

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

    if (!formData.address.trim()) {
      setFormError("Заполните адрес точки");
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
        name: formData.name.trim(),
        address: formData.address.trim(),
        latitude: existingLocation?.latitude ?? 55.7558,
        longitude: existingLocation?.longitude ?? 37.6176,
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

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Загружаем точку...</div>;
  }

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
                ? "Добавьте название и адрес новой точки компании"
                : "Обновите название и адрес точки"}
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
                Укажите отдельное название точки и отдельный адрес.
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

              <label className="block">
                <span className="mb-1 block text-muted-foreground">Адрес точки</span>
                <input
                  value={formData.address}
                  onChange={(event) => updateField("address", event.target.value)}
                  placeholder="Например, ул. Тверская, 12"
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
            <div className="flex items-start gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              Название точки и адрес теперь сохраняются отдельно, без привязки названия к карте.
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