import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Filter, Clock, Star, Users, SlidersHorizontal, X, MapPin } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";

import { listPublicShifts } from "../../features/shifts/api";
import type { Shift } from "../../features/shifts/types";
import { formatShiftDateLabel, formatShiftTimeRange, getShiftDurationHours, isUrgentShift } from "../../features/shifts/utils";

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

function ShiftListItemSkeleton() {
  return (
    <div className="w-full rounded-3xl border border-border bg-card p-5 text-left">
      <div className="mb-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>

      <div className="mb-4 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-48" />
      </div>

      <div className="border-t border-border pt-4">
        <Skeleton className="mb-4 h-8 w-24" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function ShiftCatalogScreen() {
  document.title = "GIGO - Shift Catalog";

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"rate" | "distance" | "rating">("distance");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedHours, setSelectedHours] = useState("all");
  const [selectedWorkType, setSelectedWorkType] = useState("Все типы");
  const [priceRange, setPriceRange] = useState<[number, number]>([PRICE_MIN, PRICE_MAX]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let isCancelled = false;

    const loadShifts = async () => {
      try {
        setIsLoading(true);
        const nextShifts = await listPublicShifts();
        if (!isCancelled) {
          setShifts(nextShifts);
        }
      } catch {
        if (!isCancelled) {
          setShifts([]);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadShifts();

    return () => {
      isCancelled = true;
    };
  }, []);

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
          shift.company_name.toLowerCase().includes(normalizedQuery);

        const dayLabel = formatShiftDateLabel(shift.shift_date);
        const categorySlug = shift.category.toLowerCase();

        const matchesCategory =
          selectedCategory === "all" ||
          (selectedCategory === "today" && dayLabel === "Сегодня") ||
          (selectedCategory === "tomorrow" && dayLabel === "Завтра") ||
          (selectedCategory === "urgent" && isUrgentShift(shift)) ||
          categorySlug === selectedCategory;

        const matchesWorkType =
          selectedWorkType === "Все типы" || shift.title.toLowerCase() === selectedWorkType.toLowerCase();

        const matchesPrice = shift.hourly_rate >= priceRange[0] && shift.hourly_rate <= priceRange[1];
        const duration = getShiftDurationHours(shift);

        const matchesHours =
          selectedHours === "all" ||
          (selectedHours === "4" && duration <= 4) ||
          (selectedHours === "8" && duration > 4 && duration <= 8) ||
          (selectedHours === "12" && duration > 8 && duration <= 12) ||
          (selectedHours === "12+" && duration > 12);

        return matchesSearch && matchesCategory && matchesWorkType && matchesPrice && matchesHours;
      })
      .sort((a, b) => {
        if (sortBy === "rate") return b.hourly_rate - a.hourly_rate;
        if (sortBy === "rating") return b.company_rating - a.company_rating;
        return new Date(a.shift_date).getTime() - new Date(b.shift_date).getTime();
      });
  }, [searchQuery, selectedCategory, selectedHours, selectedWorkType, priceRange, shifts, sortBy]);

  const resetFilters = () => {
    setSelectedHours("all");
    setSelectedWorkType("Все типы");
    setPriceRange([PRICE_MIN, PRICE_MAX]);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="bg-card">
        <EmployerPageHeader
          title="Все смены"
          bottomSlot={
            <>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex flex-1 items-center gap-3 rounded-2xl bg-muted px-4 py-3 shadow-sm">
                  <Search className="h-5 w-5 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Поиск смен или компаний"
                    className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => setShowFilters((prev) => !prev)}
                  className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-muted shadow-sm"
                  aria-label="Открыть фильтры"
                >
                  <Filter className="h-5 w-5" />
                  {activeFiltersCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] text-primary-foreground">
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
                        ? "text-white shadow-sm"
                        : "bg-muted text-foreground"
                    }`}
                    style={{
                      backgroundColor: selectedCategory === category.id ? category.color : undefined,
                    }}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </>
          }
        />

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
        {isLoading
          ? Array.from({ length: 4 }).map((_, index) => <ShiftListItemSkeleton key={`catalog-skeleton-${index}`} />)
          : filteredShifts.map((shift) => (
          <button
            key={shift.id}
            onClick={() => navigate(`/worker/shift/${shift.id}`)}
            className="w-full rounded-3xl border border-border bg-card p-5 text-left transition-all"
          >
            <div className="mb-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h3 className="text-xl">{shift.title}</h3>
                {isUrgentShift(shift) && (
                  <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-xs text-red-500">Срочно</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-muted-foreground">{shift.company_name}</p>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  <span className="text-sm text-muted-foreground">{shift.company_rating.toFixed(1)}</span>
                </div>
              </div>
            </div>

            <div className="mb-4 space-y-2 text-muted-foreground">
              <div>{formatShiftDateLabel(shift.shift_date)}</div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{formatShiftTimeRange(shift.start_time, shift.end_time)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{shift.spots_total - shift.spots_filled} мест</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{shift.location.address}</span>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <div className="mb-4 text-2xl text-primary">{shift.hourly_rate} ₽/час</div>
              <div className="w-full rounded-xl bg-primary px-6 py-3 text-center text-primary-foreground">
                Подробнее
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
