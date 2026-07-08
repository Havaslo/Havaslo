import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar, Clock, MapPin, Users, DollarSign, FileText,
  Shirt, AlertCircle
} from "lucide-react";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { apiRequest } from "../../lib/api";

const categories = ["Бариста", "Официант", "Повар", "Курьер", "Склад", "Мероприятия"];
const companyLocations = [
  { id: "1", name: "Coffee Lab Тверская", address: "ул. Тверская, 12" },
  { id: "2", name: "Coffee Lab Кутузовский", address: "Кутузовский пр-т, 48" },
  { id: "3", name: "Coffee Lab Мира", address: "пр-т Мира, 102" },
];

const marketRates: Record<string, { min: number; max: number }> = {
  Бариста: { min: 420, max: 500 },
  Официант: { min: 450, max: 550 },
  Повар: { min: 600, max: 900 },
  Курьер: { min: 380, max: 480 },
  Склад: { min: 350, max: 450 },
  Мероприятия: { min: 500, max: 700 },
};

export function CreateShiftScreen() {
  document.title = "GIGO - Create Shift";

  const [formData, setFormData] = useState({
    title: "", category: "", date: "", startTime: "", endTime: "",
    locationId: "", address: "", spots: 1, rate: "", description: "", requirements: "", dress: "",
  });
  const [locationError, setLocationError] = useState<string | null>(null);

  const navigate = useNavigate();

  const marketRate = formData.category ? marketRates[formData.category] : null;
  const rateNum = parseInt(formData.rate);
  const rateWarning = marketRate && !isNaN(rateNum) && rateNum < marketRate.min;
  const selectedLocation = companyLocations.find((location) => location.id === formData.locationId) ?? null;

  const updateField = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.locationId) {
      setLocationError("Выберите адрес точки для смены");
      return;
    }
    navigate("/employer/manage-shifts");
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-card">
        <EmployerPageHeader title="Создать смену" />
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-6">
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
                Адрес точки
              </span>
            </label>
            <select
              value={formData.locationId}
              onChange={(e) => {
                const locationId = e.target.value;
                const location = companyLocations.find((item) => item.id === locationId);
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
              <option value="">Выберите адрес точки</option>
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
            <textarea
              value={formData.requirements}
              onChange={(e) => updateField("requirements", e.target.value)}
              placeholder="Опыт, навыки, документы..."
              className="w-full h-24 p-4 bg-card border-2 border-border rounded-2xl resize-none focus:outline-none focus:border-primary"
            />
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
            className="w-full h-14 bg-primary text-primary-foreground rounded-2xl"
          >
            Опубликовать смену
          </button>
        </div>
      </form>
    </div>
  );
}
