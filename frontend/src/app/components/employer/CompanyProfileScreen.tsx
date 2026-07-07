import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Star, Settings, LogOut, ChevronRight, Pencil, X } from "lucide-react";
import { EmployerTabBar } from "../shared/EmployerTabBar";

const reviews = [
  { id: 1, worker: "Максим И.", rating: 5, text: "Отличный работодатель, все как договаривались", date: "1 июня 2026", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80" },
  { id: 2, worker: "Анна К.", rating: 5, text: "Приятная атмосфера, вежливый персонал", date: "31 мая 2026", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80" },
  { id: 3, worker: "Дмитрий М.", rating: 4, text: "Хорошие условия работы", date: "30 мая 2026", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80" },
];

export function CompanyProfileScreen() {
  document.title = "GIGO - Company Profile";

  const navigate = useNavigate();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [locations, setLocations] = useState([
    { id: 1, name: "Coffee Lab Тверская", address: "ул. Тверская, 12" },
    { id: 2, name: "Coffee Lab Кутузовский", address: "Кутузовский пр-т, 48" },
    { id: 3, name: "Coffee Lab Мира", address: "пр-т Мира, 102" },
  ]);
  const [locationModalMode, setLocationModalMode] = useState<"create" | "edit" | null>(null);
  const [editingLocationId, setEditingLocationId] = useState<number | null>(null);
  const [locationForm, setLocationForm] = useState({ name: "", address: "" });
  const [locationFormError, setLocationFormError] = useState("");
  const [companyInfo, setCompanyInfo] = useState({
    name: "Coffee Lab",
    inn: "7701234567",
    shiftsPublished: "247",
    since: "Января 2025",
  });
  const [teamMembers, setTeamMembers] = useState([
    {
      id: 1,
      name: "Мария П.",
      role: "Администратор",
      email: "maria@coffeelab.ru",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
    },
    {
      id: 2,
      name: "Игорь С.",
      role: "Менеджер",
      email: "igor@coffeelab.ru",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
    },
  ]);

  const updateCompanyField = (field: keyof typeof companyInfo, value: string) => {
    setCompanyInfo((prev) => ({ ...prev, [field]: value }));
  };

  const editingLocation = useMemo(
    () => locations.find((location) => location.id === editingLocationId) ?? null,
    [editingLocationId, locations],
  );

  const resetLocationForm = () => {
    setLocationForm({ name: "", address: "" });
    setLocationFormError("");
    setEditingLocationId(null);
    setLocationModalMode(null);
  };

  const openCreateLocationModal = () => {
    setLocationForm({ name: "", address: "" });
    setLocationFormError("");
    setEditingLocationId(null);
    setLocationModalMode("create");
  };

  const openEditLocationModal = (locationId: number) => {
    const location = locations.find((item) => item.id === locationId);
    if (!location) return;

    setLocationForm({ name: location.name, address: location.address });
    setLocationFormError("");
    setEditingLocationId(location.id);
    setLocationModalMode("edit");
  };

  const updateLocationField = (field: "name" | "address", value: string) => {
    setLocationForm((prev) => ({ ...prev, [field]: value }));
    if (locationFormError) {
      setLocationFormError("");
    }
  };

  const handleLocationSubmit = () => {
    const name = locationForm.name.trim();
    const address = locationForm.address.trim();

    if (!name || !address) {
      setLocationFormError("Заполните название точки и адрес");
      return;
    }

    if (locationModalMode === "edit" && editingLocationId !== null) {
      setLocations((prev) =>
        prev.map((location) =>
          location.id === editingLocationId ? { ...location, name, address } : location,
        ),
      );
      resetLocationForm();
      return;
    }

    setLocations((prev) => [
      ...prev,
      {
        id: prev.length ? Math.max(...prev.map((location) => location.id)) + 1 : 1,
        name,
        address,
      },
    ]);
    resetLocationForm();
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="flex-1 overflow-y-auto pb-4">
        <div className="bg-gradient-to-br from-[#0F172A] to-[#334155] px-6 pt-12 pb-8">
        <div className="flex items-start gap-4 mb-6">
          <div className="h-24 w-24 overflow-hidden rounded-full border border-white/20 bg-white">
            <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=320&q=80" alt="Coffee Lab" className="h-full w-full object-cover" />
          </div>
          <div className="flex-1 text-white pt-2">
            <h1 className="text-2xl mb-2">{companyInfo.name}</h1>
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-5 h-5 fill-white" />
              <span className="text-xl">4.8</span>
              <span className="text-white/60">• 247 отзывов</span>
            </div>
            <div className="flex items-center gap-1 text-white/80">
              <MapPin className="w-4 h-4" />
              <span>3 точки в Москве</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        <div className="rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg">Информация о компании</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div><span className="text-muted-foreground">Название компании:</span> <span className="ml-2">{companyInfo.name}</span></div>
            <div><span className="text-muted-foreground">ИНН:</span> <span className="ml-2">{companyInfo.inn}</span></div>
            <div><span className="text-muted-foreground">Опубликовано смен:</span> <span className="ml-2">{companyInfo.shiftsPublished}</span></div>
            <div><span className="text-muted-foreground">На платформе с:</span> <span className="ml-2">{companyInfo.since}</span></div>
          </div>
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 text-sm"
          >
            <Pencil className="h-4 w-4" />
            Редактировать
          </button>
        </div>

        <div className="rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg">Команда компании</h3>
              <p className="text-sm text-muted-foreground">Пользователи корпоративного аккаунта</p>
            </div>
          </div>

          <div className="space-y-4">
            {teamMembers.map((member) => (
              <div key={member.id} className="rounded-2xl bg-muted p-4">
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-full bg-muted">
                    <img src={member.avatar} alt={member.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{member.name}</div>
                    <div className="text-sm text-muted-foreground">{member.email}</div>
                    <div className="mt-1 text-sm">{member.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate("/employer/team")}
            className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 text-sm"
          >
            <Pencil className="h-4 w-4" />
            Редактировать
          </button>
        </div>

        <div className="rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg">Адреса точек</h3>
            <button
              onClick={openCreateLocationModal}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-[#D1D5DB] bg-white px-4 text-sm"
            >
              Создать
            </button>
          </div>
          <div className="space-y-3">
            {locations.map((location) => (
              <div key={location.id} className="rounded-xl bg-muted p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-1 font-medium">{location.name}</div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      {location.address}
                    </div>
                  </div>
                  <button
                    onClick={() => openEditLocationModal(location.id)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D1D5DB] bg-white text-muted-foreground"
                    aria-label={`Редактировать ${location.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
          <h3 className="text-lg mb-4">Отзывы исполнителей</h3>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="p-4 bg-muted rounded-2xl">
                <div className="flex items-start gap-3 mb-3">
                  <div className="h-10 w-10 overflow-hidden rounded-full bg-white">
                    <img src={review.avatar} alt={review.worker} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{review.worker}</span>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < review.rating ? "text-[#F59E0B] fill-[#F59E0B]" : "text-border"}`} />
                        ))}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">{review.date}</div>
                  </div>
                </div>
                <p className="text-sm">{review.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <button
            onClick={() => alert("Настройки появятся в следующей версии")}
            className="w-full flex items-center justify-between rounded-2xl border border-[#D1D5DB] bg-white p-4 shadow-none"
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-muted-foreground" />
              <span>Настройки компании</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center justify-between rounded-2xl border border-[#D1D5DB] bg-white p-4 text-destructive shadow-none"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5" />
              <span>Выйти из аккаунта</span>
            </div>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      </div>

      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-4 pb-4 pt-10">
          <div className="w-full max-w-md rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="whitespace-nowrap text-lg">Редактирование компании</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 text-sm">
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Название компании</span>
                <input value={companyInfo.name} onChange={(e) => updateCompanyField("name", e.target.value)} className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-muted-foreground">ИНН</span>
                <input value={companyInfo.inn} onChange={(e) => updateCompanyField("inn", e.target.value)} className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Опубликовано смен</span>
                <input value={companyInfo.shiftsPublished} onChange={(e) => updateCompanyField("shiftsPublished", e.target.value)} className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-muted-foreground">На платформе с</span>
                <input value={companyInfo.since} onChange={(e) => updateCompanyField("since", e.target.value)} className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none" />
              </label>
            </div>
          </div>
        </div>
      )}

      {locationModalMode && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-4 pb-4 pt-10">
          <div className="w-full max-w-md rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg">
                  {locationModalMode === "create" ? "Создание точки" : "Редактирование точки"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {locationModalMode === "create"
                    ? "Добавьте новую точку компании"
                    : `Обновите данные для ${editingLocation?.name ?? "точки"}`}
                </p>
              </div>
              <button
                onClick={resetLocationForm}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground"
                aria-label="Закрыть форму точки"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Название точки</span>
                <input
                  value={locationForm.name}
                  onChange={(e) => updateLocationField("name", e.target.value)}
                  placeholder="Например, Coffee Lab Патриаршие"
                  className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-muted-foreground">Адрес</span>
                <input
                  value={locationForm.address}
                  onChange={(e) => updateLocationField("address", e.target.value)}
                  placeholder="Например, Малый Палашёвский пер., 6"
                  className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none"
                />
              </label>

              {locationFormError && (
                <p className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-sm text-[#B91C1C]">
                  {locationFormError}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={resetLocationForm}
                  className="flex-1 rounded-xl border border-[#D1D5DB] bg-white px-4 py-3 text-sm"
                >
                  Отмена
                </button>
                <button
                  onClick={handleLocationSubmit}
                  className="flex-1 rounded-xl bg-[#111827] px-4 py-3 text-sm text-white"
                >
                  {locationModalMode === "create" ? "Создать" : "Сохранить"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <EmployerTabBar />
    </div>
  );
}
