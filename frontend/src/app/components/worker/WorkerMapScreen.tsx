import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { TabBar } from "../shared/TabBar";
import { Slider } from "../ui/slider";

const categories = [
  { id: "all", name: "Все", color: "#FF6B00" },
  { id: "today", name: "Сегодня", color: "#22C55E" },
  { id: "tomorrow", name: "Завтра", color: "#0F172A" },
  { id: "urgent", name: "Срочно", color: "#EF4444" },
  { id: "barista", name: "Бариста", color: "#FF6B00" },
  { id: "waiter", name: "Официант", color: "#F59E0B" },
  { id: "warehouse", name: "Склад", color: "#0F172A" },
  { id: "events", name: "Мероприятия", color: "#22C55E" },
];

const workTypes = [
  "Все типы",
  "Бариста",
  "Официант",
  "Курьер",
  "Повар",
  "Сотрудник склада",
  "Бармен",
  "Администратор",
  "Промоутер",
  "Грузчик",
];

const hourOptions = [
  { id: "all", label: "Любая длительность" },
  { id: "4", label: "До 4 часов" },
  { id: "8", label: "4–8 часов" },
  { id: "12", label: "8–12 часов" },
  { id: "12+", label: "12+ часов" },
];

const PRICE_MIN = 400;
const PRICE_MAX = 1000;

const mapShifts = [
  { id: 1, title: "Бариста", company: "Coffee Lab", rate: 500, duration: 6, lat: 55.7558, lng: 37.6173, category: "barista" },
  { id: 2, title: "Официант", company: "Terrace", rate: 600, duration: 8, lat: 55.7520, lng: 37.6156, category: "waiter" },
  { id: 3, title: "Курьер", company: "FastDelivery", rate: 450, duration: 4, lat: 55.7600, lng: 37.6200, category: "warehouse" },
  { id: 4, title: "Повар", company: "Burger King", rate: 800, duration: 12, lat: 55.7580, lng: 37.6250, category: "urgent", urgent: true },
  { id: 5, title: "Сотрудник склада", company: "Wildberries", rate: 700, duration: 10, lat: 55.7530, lng: 37.6100, category: "warehouse" },
  { id: 6, title: "Бармен", company: "Sky Bar", rate: 900, duration: 7, lat: 55.7540, lng: 37.6180, category: "waiter" },
  { id: 7, title: "Администратор", company: "Fitness First", rate: 550, duration: 5, lat: 55.7570, lng: 37.6220, category: "events" },
  { id: 8, title: "Промоутер", company: "Event Agency", rate: 600, duration: 9, lat: 55.7510, lng: 37.6140, category: "events", urgent: true },
  { id: 9, title: "Бариста", company: "Starbucks", rate: 520, duration: 6, lat: 55.7590, lng: 37.6190, category: "barista" },
  { id: 10, title: "Грузчик", company: "Ozon", rate: 650, duration: 11, lat: 55.7550, lng: 37.6260, category: "warehouse" },
];

export function WorkerMapScreen() {
  document.title = "GIGO - Worker Map";

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedShift, setSelectedShift] = useState<typeof mapShifts[0] | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedHours, setSelectedHours] = useState("all");
  const [selectedWorkType, setSelectedWorkType] = useState("Все типы");
  const [priceRange, setPriceRange] = useState([PRICE_MIN, PRICE_MAX]);
  const navigate = useNavigate();

  const getRateColor = (rate: number) => {
    if (rate >= 800) return "#22C55E";
    if (rate >= 600) return "#FF6B00";
    return "#0F172A";
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedHours !== "all") count += 1;
    if (selectedWorkType !== "Все типы") count += 1;
    if (priceRange[0] !== PRICE_MIN || priceRange[1] !== PRICE_MAX) count += 1;
    return count;
  }, [selectedHours, selectedWorkType, priceRange]);

  const filteredShifts = mapShifts.filter((shift) => {
    const matchesCategory =
      selectedCategory === "all" || shift.category === selectedCategory || (selectedCategory === "urgent" && shift.urgent);

    const matchesWorkType =
      selectedWorkType === "Все типы" || shift.title.toLowerCase() === selectedWorkType.toLowerCase();

    const matchesPrice =
      shift.rate >= priceRange[0] && shift.rate <= priceRange[1];

    const matchesHours =
      selectedHours === "all" ||
      (selectedHours === "4" && shift.duration <= 4) ||
      (selectedHours === "8" && shift.duration > 4 && shift.duration <= 8) ||
      (selectedHours === "12" && shift.duration > 8 && shift.duration <= 12) ||
      (selectedHours === "12+" && shift.duration > 12);

    return matchesCategory && matchesWorkType && matchesPrice && matchesHours;
  });

  const resetFilters = () => {
    setSelectedHours("all");
    setSelectedWorkType("Все типы");
    setPriceRange([PRICE_MIN, PRICE_MAX]);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="relative flex-1">
        <div className="absolute inset-0 bg-gradient-to-br from-muted to-background">
          <div className="absolute inset-0" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23CBD5E1' fill-opacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')" }}></div>

          {filteredShifts.map((shift) => {
            const yPos = ((shift.lat - 55.75) * 10000 + 50);
            const xPos = ((shift.lng - 37.61) * 8000 + 50);

            return (
              <button
                key={shift.id}
                onClick={() => setSelectedShift(shift)}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all hover:scale-110"
                style={{
                  top: `${yPos}%`,
                  left: `${xPos}%`,
                }}
              >
                <div
                  className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-white ${
                    shift.urgent ? "animate-pulse" : ""
                  }`}
                  style={{ backgroundColor: getRateColor(shift.rate) }}
                >
                  <MapPin className="w-6 h-6" fill="white" />
                </div>
                {shift.urgent && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full border-2 border-white"></div>
                )}
              </button>
            );
          })}
        </div>

        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-white to-transparent">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex-1 bg-white rounded-2xl shadow-lg">
              <div className="flex items-center gap-3 px-4 py-3">
                <Search className="w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Поиск по карте..."
                  className="flex-1 bg-transparent focus:outline-none"
                />
              </div>
            </div>
            <button
              onClick={() => setIsFilterOpen(true)}
              className="relative w-12 h-12 bg-white rounded-2xl shadow-lg flex items-center justify-center"
            >
              <Filter className="w-5 h-5" />
              {activeFiltersCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-primary text-primary-foreground rounded-full text-[11px] flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full transition-all shadow-md ${
                  selectedCategory === category.id
                    ? "text-white"
                    : "bg-white text-foreground"
                }`}
                style={{
                  backgroundColor: selectedCategory === category.id ? category.color : undefined,
                }}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {selectedShift && (
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="bg-white rounded-3xl p-6 shadow-2xl">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF8533] flex items-center justify-center text-3xl flex-shrink-0">
                  {selectedShift.urgent ? "🔥" : "💼"}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl mb-1">{selectedShift.title}</h3>
                      <p className="text-muted-foreground">{selectedShift.company}</p>
                    </div>
                    <button
                      onClick={() => setSelectedShift(null)}
                      className="text-muted-foreground"
                    >
                      ✕
                    </button>
                  </div>
                  {selectedShift.urgent && (
                    <span className="inline-block px-3 py-1 bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white rounded-full text-sm">
                      🔥 Срочная смена
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Ставка</div>
                  <div className="text-3xl text-primary">{selectedShift.rate} ₽/час</div>
                  <div className="text-sm text-muted-foreground mt-1">Смена на {selectedShift.duration} ч</div>
                </div>
                <button
                  onClick={() => navigate(`/worker/shift/${selectedShift.id}`)}
                  className="px-8 py-3 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:shadow-xl transition-all"
                >
                  Подробнее
                </button>
              </div>
            </div>
          </div>
        )}

        {isFilterOpen && (
          <div className="absolute inset-0 z-20 flex items-end bg-black/40">
            <div className="w-full max-h-[85vh] overflow-y-auto rounded-t-[32px] bg-white p-5 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <SlidersHorizontal className="h-4 w-4" />
                    Фильтры
                  </div>
                  <h2 className="mt-1 text-2xl">Подберите подходящую смену</h2>
                </div>
                <button
                  onClick={() => setIsFilterOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6 pb-2">
                <section>
                  <div className="mb-3 text-base">Кол-во часов в смене</div>
                  <div className="flex flex-wrap gap-2">
                    {hourOptions.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setSelectedHours(option.id)}
                        className={`rounded-full px-4 py-2 text-sm transition-all ${
                          selectedHours === option.id
                            ? "bg-primary text-primary-foreground shadow-lg"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <div className="mb-3 text-base">Тип работы</div>
                  <div className="grid grid-cols-2 gap-2">
                    {workTypes.map((type) => (
                      <button
                        key={type}
                        onClick={() => setSelectedWorkType(type)}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm transition-all ${
                          selectedWorkType === type
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-white text-foreground"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <div className="mb-3 text-base">Стоимость подработки</div>
                  <div className="rounded-3xl bg-muted/60 px-4 py-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
                        <div className="text-xs text-muted-foreground">От</div>
                        <div className="mt-1 text-lg text-foreground">{priceRange[0]} ₽</div>
                      </div>
                      <div className="text-sm text-muted-foreground">—</div>
                      <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
                        <div className="text-xs text-muted-foreground">До</div>
                        <div className="mt-1 text-lg text-foreground">{priceRange[1]} ₽</div>
                      </div>
                    </div>

                    <Slider
                      min={PRICE_MIN}
                      max={PRICE_MAX}
                      step={10}
                      value={priceRange}
                      onValueChange={(value) => setPriceRange(value as [number, number])}
                      className="py-3"
                    />

                    <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                      <span>{PRICE_MIN} ₽</span>
                      <span>{PRICE_MAX} ₽</span>
                    </div>
                  </div>
                </section>
              </div>

              <div className="sticky bottom-0 mt-6 flex gap-3 bg-white pt-4">
                <button
                  onClick={resetFilters}
                  className="flex-1 rounded-2xl border border-border px-4 py-3 text-sm"
                >
                  Сбросить
                </button>
                <button
                  onClick={() => {
                    setSelectedShift(null);
                    setIsFilterOpen(false);
                  }}
                  className="flex-1 rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground shadow-lg"
                >
                  Показать {filteredShifts.length} смен
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <TabBar />
    </div>
  );
}
