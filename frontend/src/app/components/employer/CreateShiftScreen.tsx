import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Calendar, Clock, MapPin, Users, DollarSign, FileText,
  Shirt, AlertCircle, Camera, X
} from "lucide-react";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { useAuth } from "../../contexts/AuthContext";
import { getEmployerProfile } from "../../features/employer/api";
import type { EmployerLocation } from "../../features/employer/types";
import { createEmployerShift, getEmployerShift, updateEmployerShift } from "../../features/shifts/api";
import { ApiError } from "../../lib/api";
import { uploadImage } from "../../features/uploads/api";

const categories = ["Бариста", "Официант", "Повар", "Курьер", "Склад", "Мероприятия"];
const marketRates: Record<string, { min: number; max: number }> = {
  Бариста: { min: 420, max: 500 },
  Официант: { min: 450, max: 550 },
  Повар: { min: 600, max: 900 },
  Курьер: { min: 380, max: 480 },
  Склад: { min: 350, max: 450 },
  Мероприятия: { min: 500, max: 700 },
};

function normalizeRequirementItems(requirements: string[] | string | null | undefined) {
  if (Array.isArray(requirements)) {
    const cleaned = requirements
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);

    return cleaned.length > 0 ? cleaned : [""];
  }

  if (typeof requirements === "string") {
    const cleaned = requirements
      .split(/\r?\n|;/)
      .map((item) => item.trim())
      .filter(Boolean);

    return cleaned.length > 0 ? cleaned : [""];
  }

  return [""];
}

export function CreateShiftScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const isEditMode = Boolean(id);

  document.title = isEditMode ? "GIGO - Редактирование смены" : "GIGO - Create Shift";

  const [formData, setFormData] = useState({
    title: "", category: "", date: "", startTime: "", endTime: "",
    locationId: "", address: "", spots: 1, rate: "", description: "", requirements: [""], dress: "", photos: [] as string[],
  });
  const [locationError, setLocationError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [companyLocations, setCompanyLocations] = useState<EmployerLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);

  const marketRate = formData.category ? marketRates[formData.category] : null;
  const rateNum = parseInt(formData.rate);
  const rateWarning = marketRate && !isNaN(rateNum) && rateNum < marketRate.min;
  const selectedLocation = useMemo(
    () => companyLocations.find((location) => String(location.id) === formData.locationId) ?? null,
    [companyLocations, formData.locationId],
  );

  useEffect(() => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    let isCancelled = false;

    const loadData = async () => {
      try {
        setIsLoading(true);
        setFormError(null);

        const profile = await getEmployerProfile(session.user.id);
        if (isCancelled) return;

        setCompanyLocations(profile.locations);

        if (id) {
          const shift = await getEmployerShift(session.user.id, Number(id));
          if (isCancelled) return;

          setFormData({
            title: shift.title,
            category: shift.category,
            date: shift.shift_date,
            startTime: shift.start_time.slice(0, 5),
            endTime: shift.end_time.slice(0, 5),
            locationId: String(shift.location.id),
            address: shift.location.address,
            spots: shift.spots_total,
            rate: String(shift.hourly_rate),
            description: shift.description,
            requirements: normalizeRequirementItems(shift.requirements),
            dress: shift.dress_code ?? "",
            photos: shift.photos ?? [],
          });
        }
      } catch {
        if (!isCancelled) {
          setFormError("Не удалось загрузить данные смены");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      isCancelled = true;
    };
  }, [id, navigate, session]);

  const updateField = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formError) setFormError(null);
  };

  const updateRequirement = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      requirements: prev.requirements.map((item, itemIndex) => (itemIndex === index ? value : item)),
    }));
    if (formError) setFormError(null);
  };

  const addRequirement = () => {
    setFormData((prev) => ({
      ...prev,
      requirements: [...prev.requirements, ""],
    }));
  };

  const removeRequirement = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      requirements: prev.requirements.length === 1
        ? [""]
        : prev.requirements.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) {
      return;
    }

    const availableSlots = Math.max(0, 6 - formData.photos.length);
    const filesToUpload = files.slice(0, availableSlots);

    if (!filesToUpload.length) {
      event.target.value = "";
      return;
    }

    setIsUploadingPhotos(true);
    setFormError(null);

    try {
      const uploadedPhotos = await Promise.all(filesToUpload.map(async (file) => {
        const uploaded = await uploadImage(file);
        return uploaded.url;
      }));

      setFormData((prev) => ({
        ...prev,
        photos: [...prev.photos, ...uploadedPhotos].slice(0, 6),
      }));
    } catch {
      setFormError("Не удалось загрузить фотографии смены");
    } finally {
      setIsUploadingPhotos(false);
      event.target.value = "";
    }
  };

  const removePhoto = (photoIndex: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, index) => index !== photoIndex),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.locationId) {
      setLocationError("Выберите точку для смены");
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
        location_id: Number(formData.locationId),
        title: formData.title,
        category: formData.category,
        shift_date: formData.date,
        start_time: `${formData.startTime}:00`,
        end_time: `${formData.endTime}:00`,
        spots_total: formData.spots,
        hourly_rate: Number(formData.rate),
        description: formData.description,
        requirements: formData.requirements.map((item) => item.trim()).filter(Boolean).join("\n") || undefined,
        dress_code: formData.dress || undefined,
        photos: formData.photos,
        status: "published" as const,
      };

      if (isEditMode && id) {
        await updateEmployerShift(session.user.id, Number(id), payload);
      } else {
        await createEmployerShift(session.user.id, payload);
      }

      navigate("/employer/manage-shifts");
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        const details = caughtError.details as { detail?: Array<{ msg?: string }> | string } | null;

        if (caughtError.status === 422 && Array.isArray(details?.detail) && details.detail[0]?.msg) {
          setFormError(`Не удалось сохранить смену: ${details.detail[0].msg}`);
        } else if (typeof details?.detail === "string") {
          setFormError(`Не удалось сохранить смену: ${details.detail}`);
        } else {
          setFormError(`Не удалось сохранить смену. Код ошибки: ${caughtError.status}.`);
        }
      } else {
        setFormError("Не удалось сохранить смену. Попробуйте ещё раз.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Загружаем форму смены...</div>;
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-card">
        <EmployerPageHeader title={isEditMode ? "Редактировать смену" : "Создать смену"} />
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-6">
          {formError && (
            <div className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
              {formError}
            </div>
          )}

          <div>
            <label className="block mb-3">
              <span className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Название смены
              </span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="Например: Бариста на утреннюю смену"
              className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="block mb-3">Категория</label>
            <select
              value={formData.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
              required
            >
              <option value="">Выберите категорию</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 [&>*]:min-w-0">
            <div>
              <label className="block mb-3">
                <span className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Дата
                </span>
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => updateField("date", e.target.value)}
                className="block w-full min-w-0 h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="block mb-3">
                <span className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Мест
                </span>
              </label>
              <input
                type="number"
                value={formData.spots}
                onChange={(e) => updateField("spots", parseInt(e.target.value))}
                min="1"
                className="block w-full min-w-0 h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 [&>*]:min-w-0">
            <div>
              <label className="block mb-3">
                <span className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Начало
                </span>
              </label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => updateField("startTime", e.target.value)}
                className="block w-full min-w-0 h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="block mb-3">
                <span className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Конец
                </span>
              </label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => updateField("endTime", e.target.value)}
                className="block w-full min-w-0 h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-3">
              <span className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Точка
              </span>
            </label>
            <select
              value={formData.locationId}
              onChange={(e) => {
                const locationId = e.target.value;
                  const location = companyLocations.find((item) => String(item.id) === locationId);
                setFormData((prev) => ({
                  ...prev,
                  locationId,
                  address: location?.address ?? "",
                }));
                setLocationError(null);
              }}
              className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
              required
            >
              <option value="">Выберите точку</option>
              {companyLocations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name} — {location.address}
                </option>
              ))}
            </select>

            {selectedLocation && (
              <div className="mt-3 rounded-2xl border border-border bg-muted/40 p-4 text-sm">
                <div className="font-medium">{selectedLocation.name}</div>
                <div className="mt-1 text-muted-foreground">{selectedLocation.address}</div>
              </div>
            )}

            {locationError && (
              <p className="text-sm text-[#B91C1C] mt-2">{locationError}</p>
            )}
          </div>

          <div>
            <label className="block mb-3">
              <span className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                Ставка в час
              </span>
            </label>
            <div className="relative">
              <input
                type="number"
                value={formData.rate}
                onChange={(e) => updateField("rate", e.target.value)}
                placeholder="500"
                className={`w-full h-14 px-4 pr-12 bg-card border-2 rounded-2xl focus:outline-none focus:border-primary ${rateWarning ? "border-[#F59E0B]" : "border-border"}`}
                required
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">₽</span>
            </div>
            {marketRate && (
              <p className="text-sm text-muted-foreground mt-2">
                Рынок для {formData.category}: {marketRate.min}-{marketRate.max} ₽/час
              </p>
            )}
            {rateWarning && (
              <div className="mt-2 flex items-start gap-2 rounded-xl bg-[#F59E0B]/10 px-3 py-2 text-sm text-[#B45309]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                Ставка ниже рыночной — может быть меньше откликов
              </div>
            )}
          </div>

          <div>
            <label className="block mb-3">
              <span className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Описание
              </span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Что нужно делать на смене?"
              className="w-full h-28 p-4 bg-card border-2 border-border rounded-2xl resize-none focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="block mb-3">
              <span className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Требования
              </span>
            </label>
            <div className="space-y-3">
              {formData.requirements.map((requirement, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
                    {index + 1}
                  </div>
                  <input
                    type="text"
                    value={requirement}
                    onChange={(e) => updateRequirement(index, e.target.value)}
                    placeholder="Например: Медкнижка или опыт от 6 месяцев"
                    className="h-12 flex-1 rounded-2xl border-2 border-border bg-card px-4 focus:outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => removeRequirement(index)}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
                    aria-label={`Удалить требование ${index + 1}`}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addRequirement}
                className="w-full rounded-2xl border border-dashed border-border px-4 py-3 text-sm text-primary"
              >
                + Добавить требование
              </button>
            </div>
          </div>

          <div>
            <label className="block mb-3">
              <span className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                Фотографии смены
              </span>
            </label>
            <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card px-4 py-6 text-center">
              <Camera className="mb-3 h-6 w-6 text-primary" />
              <span className="text-sm">{isUploadingPhotos ? "Загружаем фотографии..." : "Добавьте фото точки, зала или рабочего места"}</span>
              <span className="mt-1 text-xs text-muted-foreground">До 6 фотографий</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} disabled={isUploadingPhotos} />
            </label>

            {formData.photos.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {formData.photos.map((photo, index) => (
                  <div key={`${photo}-${index}`} className="relative overflow-hidden rounded-2xl bg-muted">
                    <img src={photo} alt={`Фото смены ${index + 1}`} className="h-28 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white"
                      aria-label={`Удалить фото ${index + 1}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block mb-3">
              <span className="flex items-center gap-2">
                <Shirt className="w-5 h-5 text-primary" />
                Форма одежды
              </span>
            </label>
            <input
              type="text"
              value={formData.dress}
              onChange={(e) => updateField("dress", e.target.value)}
              placeholder="Например: Чёрные брюки, белая рубашка"
              className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="sticky bottom-0 p-6 bg-card/95 backdrop-blur-sm border-t border-border">
          <button
            type="submit"
            disabled={isSubmitting || isUploadingPhotos}
            className="w-full h-14 bg-primary text-primary-foreground rounded-2xl disabled:opacity-60"
          >
            {isSubmitting ? "Сохраняем..." : isEditMode ? "Сохранить смену" : "Опубликовать смену"}
          </button>
        </div>
      </form>
    </div>
  );
}
