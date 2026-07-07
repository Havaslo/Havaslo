import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Filter, Clock, Star, Users, SlidersHorizontal, X } from "lucide-react";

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

const shifts = [
  {
    id: 1,
    title: "Бариста",
    company: "Coffee Lab",
    rating: 4.8,
    address: "ул. Тверская, 12",
    date: "Сегодня",
    time: "10:00-18:00",
    duration: 8,
    rate: 500,
    distance: "0.5 км",
    spots: 2,
    logo: "☕",
    category: "barista",
  },
  {
    id: 2,
    title: "Официант",
    company: "Terrace Restaurant",
    rating: 4.9,
    address: "Кутузовский пр-т, 48",
    date: "Завтра",
    time: "12:00-22:00",
    duration: 10,
    rate: 600,
    distance: "1.2 км",
    spots: 3,
    logo: "🍽️",
    category: "waiter",
  },
  {
    id: 3,
    title: "Курьер",
    company: "FastDelivery",
    rating: 4.6,
    address: "пр-т Мира, 102",
    date: "Сегодня",
    time: "09:00-18:00",
    duration: 9,
    rate: 450,
    distance: "0.8 км",
    spots: 5,
    logo: "📦",
    category: "warehouse",
  },
  {
    id: 4,
    title: "Повар",
    company: "Burger King",
    rating: 4.7,
    address: "ТЦ Европейский",
    date: "Сегодня",
    time: "14:00-23:00",
    duration: 9,
    rate: 800,
    distance: "2.3 км",
    spots: 2,
    logo: "🍔",
    urgent: true,
    category: "urgent",
  },
  {
    id: 5,
    title: "Сотрудник склада",
    company: "Wildberries",
    rating: 4.5,
    address: "Ленинградское ш., 25",
    date: "Завтра",
    time: "08:00-20:00",
    duration: 12,
    rate: 700,
    distance: "3.5 км",
    spots: 10,
    logo: "📦",
    urgent: true,
    category: "warehouse",
  },
  {
    id: 6,
    title: "Бармен",
    company: "Sky Bar",
    rating: 4.9,
    address: "Москва-Сити, Башня Федерация",
    date: "Пятница",
    time: "18:00-02:00",
    duration: 8,
    rate: 900,
    distance: "4.2 км",
    spots: 2,
    logo: "🍸",
    category: "waiter",
  },
];

export function ShiftCatalogScreen() {
  document.title = "GIGO - Shift Catalog";

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"rate" | "distance" | "rating">("distance");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedHours, setSelectedHours] = useState("all");
  const [selectedWorkType, setSelectedWorkType] = useState("Все типы");
  const [priceRange, setPriceRange] = useState<[number, number]>([PRICE_MIN, PRICE_MAX]);
  const navigate = useNavigate();

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedHours !== "all") count += 1;
    if (selectedWorkType !== "Все типы") count += 1;
    if (priceRange[0] !== PRICE_MIN || priceRange[1] !== PRICE_MAX) count += 1;
    return count;
  }, [selectedHours, selectedWorkType, priceRange]);

  const filteredShifts = useMemo(() => {
    const normalizedQuery = searchQuery.toLowerCase();

    return [...shifts]
      .filter((shift) => {
        const matchesSearch =
          shift.title.toLowerCase().includes(normalizedQuery) ||
          shift.company.toLowerCase().includes(normalizedQuery);

        const matchesCategory =
          selectedCategory === "all" ||
          (selectedCategory === "today" && shift.date === "Сегодня") ||
          (selectedCategory === "tomorrow" && shift.date === "Завтра") ||
          (selectedCategory === "urgent" && shift.urgent) ||
          shift.category === selectedCategory;

        const matchesWorkType =
          selectedWorkType === "Все типы" || shift.title.toLowerCase() === selectedWorkType.toLowerCase();

        const matchesPrice = shift.rate >= priceRange[0] && shift.rate <= priceRange[1];

        const matchesHours =
          selectedHours === "all" ||
          (selectedHours === "4" && shift.duration <= 4) ||
          (selectedHours === "8" && shift.duration > 4 && shift.duration <= 8) ||
          (selectedHours === "12" && shift.duration > 8 && shift.duration <= 12) ||
          (selectedHours === "12+" && shift.duration > 12);

        return matchesSearch && matchesCategory && matchesWorkType && matchesPrice && matchesHours;
      })
      .sort((a, b) => {
        if (sortBy === "rate") return b.rate - a.rate;
        if (sortBy === "rating") return b.rating - a.rating;
        return parseFloat(a.distance) - parseFloat(b.distance);
      });
  }, [searchQuery, selectedCategory, selectedHours, selectedWorkType, priceRange, sortBy]);

  const resetFilters = () => {
    setSelectedHours("all");
    setSelectedWorkType("Все типы");
    setPriceRange([PRICE_MIN, PRICE_MAX]);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="border-b border-border bg-card px-6 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl">Все смены</h1>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex-1 rounded-2xl bg-muted/70">
            <div className="flex items-center gap-3 px-4 py-3">
              <Search className="w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по карте..."
                className="flex-1 bg-transparent focus:outline-none"
              />
            </div>
          </div>
          <button
            onClick={() => setShowFilters((prev) => !prev)}
            className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/70"
          >
            <Filter className="w-5 h-5" />
            {activeFiltersCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] text-primary-foreground">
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
              className={`flex-shrink-0 rounded-full px-4 py-2 transition-all ${
                selectedCategory === category.id
                  ? "text-white"
                  : "bg-muted/70 text-foreground"
              }`}
              style={{
                backgroundColor: selectedCategory === category.id ? category.color : undefined,
              }}
            >
              {category.name}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="fixed inset-0 z-20 flex items-end bg-black/40">
            <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-[32px] bg-card p-5 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <SlidersHorizontal className="h-4 w-4" />
                    Фильтры
                  </div>
                  <h2 className="mt-1 text-2xl">Подберите подходящую смену</h2>
                </div>
                <button
                  onClick={() => setShowFilters(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6 pb-2">
                <section>
                  <div className="mb-3 text-base">Сортировка</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "distance", label: "По расстоянию" },
                      { id: "rate", label: "По ставке" },
                      { id: "rating", label: "По рейтингу" },
                    ].map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setSortBy(option.id as "rate" | "distance" | "rating")}
                        className={`rounded-full px-4 py-2 text-sm transition-all ${
                          sortBy === option.id ? "bg-primary text-primary-foreground shadow-lg" : "bg-muted text-foreground"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <div className="mb-3 text-base">Кол-во часов в смене</div>
                  <div className="flex flex-wrap gap-2">
                    {hourOptions.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setSelectedHours(option.id)}
                        className={`rounded-full px-4 py-2 text-sm transition-all ${
                          selectedHours === option.id ? "bg-primary text-primary-foreground shadow-lg" : "bg-muted text-foreground"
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
                            : "border-border bg-card text-foreground"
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
                      <div className="rounded-2xl bg-card px-4 py-3 shadow-sm">
                        <div className="text-xs text-muted-foreground">От</div>
                        <div className="mt-1 text-lg text-foreground">{priceRange[0]} ₽</div>
                      </div>
                      <div className="text-sm text-muted-foreground">—</div>
                      <div className="rounded-2xl bg-card px-4 py-3 shadow-sm">
                        <div className="text-xs text-muted-foreground">До</div>
                        <div className="mt-1 text-lg text-foreground">{priceRange[1]} ₽</div>
                      </div>
                    </div>

                    <input
                      type="range"
                      min={PRICE_MIN}
                      max={PRICE_MAX}
                      step={10}
                      value={priceRange[0]}
                      onChange={(e) =>
                        setPriceRange(([_, max]) => [Math.min(Number(e.target.value), max), max])
                      }
                      className="mb-3 w-full"
                    />
                    <input
                      type="range"
                      min={PRICE_MIN}
                      max={PRICE_MAX}
                      step={10}
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange(([min]) => [min, Math.max(Number(e.target.value), min)])
                      }
                      className="w-full"
                    />

                    <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                      <span>{PRICE_MIN} ₽</span>
                      <span>{PRICE_MAX} ₽</span>
                    </div>
                  </div>
                </section>
              </div>

              <div className="sticky bottom-0 mt-6 flex gap-3 bg-card pt-4">
                <button
                  onClick={resetFilters}
                  className="flex-1 rounded-2xl border border-border px-4 py-3 text-sm"
                >
                  Сбросить
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="flex-1 rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground shadow-lg"
                >
                  Показать {filteredShifts.length} смен
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {filteredShifts.map((shift) => (
          <button
            key={shift.id}
            onClick={() => navigate(`/worker/shift/${shift.id}`)}
            className={`w-full rounded-3xl border bg-card p-5 text-left transition-all ${
              shift.urgent ? "border-red-200 dark:border-red-500/30" : "border-border"
            }`}
            style={
              shift.urgent
                ? {
                    backgroundImage:
                      "linear-gradient(to bottom right, rgba(239, 68, 68, 0.2), rgba(239, 68, 68, 0.06))",
                  }
                : undefined
            }
          >
            <div className="mb-4">
              <h3 className="mb-2 text-xl">{shift.title}</h3>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-muted-foreground">{shift.company}</p>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  <span className="text-sm text-muted-foreground">{shift.rating}</span>
                </div>
              </div>
              {shift.urgent && (
                <span className="mt-3 inline-block rounded-full bg-red-500 px-3 py-1 text-sm text-white">
                  🔥 Срочная смена
                </span>
              )}
            </div>

            <div className="mb-4 space-y-2 text-muted-foreground">
              <div>{shift.date}</div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{shift.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{shift.spots} мест</span>
              </div>
            </div>

            <div className={`border-t pt-4 ${shift.urgent ? "border-red-200" : "border-border"}`}>
              <div className={`mb-4 text-2xl ${shift.urgent ? "text-red-500" : "text-primary"}`}>{shift.rate} ₽/час</div>
              <div className={`w-full rounded-xl px-6 py-3 text-center ${shift.urgent ? "bg-red-500 text-white" : "bg-primary text-primary-foreground"}`}>
                Подробнее
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
