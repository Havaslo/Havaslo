import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Filter, MapPin, Clock, Star, Users } from "lucide-react";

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

const shifts = [
  {
    id: 1,
    title: "Бариста",
    company: "Coffee Lab",
    rating: 4.8,
    address: "ул. Тверская, 12",
    date: "Сегодня",
    time: "10:00-18:00",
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
  const navigate = useNavigate();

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

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === "rate") return b.rate - a.rate;
        if (sortBy === "rating") return b.rating - a.rating;
        return parseFloat(a.distance) - parseFloat(b.distance);
      });
  }, [searchQuery, selectedCategory, sortBy]);

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="bg-white px-6 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center flex-shrink-0"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl">Все смены</h1>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <div className="flex-1 bg-white rounded-2xl shadow-lg">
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
            className="w-12 h-12 bg-white rounded-2xl shadow-lg flex items-center justify-center"
          >
            <Filter className="w-5 h-5" />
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

        {showFilters && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSortBy("distance")}
              className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
                sortBy === "distance" ? "bg-primary text-primary-foreground" : "bg-muted"
              }`}
            >
              По расстоянию
            </button>
            <button
              onClick={() => setSortBy("rate")}
              className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
                sortBy === "rate" ? "bg-primary text-primary-foreground" : "bg-muted"
              }`}
            >
              По ставке
            </button>
            <button
              onClick={() => setSortBy("rating")}
              className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
                sortBy === "rating" ? "bg-primary text-primary-foreground" : "bg-muted"
              }`}
            >
              По рейтингу
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {filteredShifts.map((shift) => (
          <button
            key={shift.id}
            onClick={() => navigate(`/worker/shift/${shift.id}`)}
            className={`w-full rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all text-left ${
              shift.urgent
                ? "bg-gradient-to-br from-[#EF4444] to-[#DC2626] text-white"
                : "bg-white"
            }`}
          >
            <div className="flex items-start gap-4 mb-4">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 ${
                  shift.urgent ? "bg-white/20 backdrop-blur-sm" : "bg-gradient-to-br from-[#FF6B00] to-[#FF8533]"
                }`}
              >
                {shift.logo}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-xl mb-1">{shift.title}</h3>
                    <p className={shift.urgent ? "text-white/80" : "text-muted-foreground"}>
                      {shift.company}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star
                      className={`w-4 h-4 ${
                        shift.urgent ? "text-white fill-white" : "text-[#F59E0B] fill-[#F59E0B]"
                      }`}
                    />
                    <span className={shift.urgent ? "text-white" : ""}>{shift.rating}</span>
                  </div>
                </div>
                {shift.urgent && (
                  <span className="inline-block px-3 py-1 bg-white/30 backdrop-blur-sm rounded-full text-sm">
                    🔥 Срочная смена
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className={`flex items-center gap-2 ${shift.urgent ? "text-white/80" : "text-muted-foreground"}`}>
                <MapPin className="w-4 h-4" />
                <span className="text-sm truncate">{shift.address}</span>
              </div>
              <div className={`flex items-center gap-2 ${shift.urgent ? "text-white/80" : "text-muted-foreground"}`}>
                <Clock className="w-4 h-4" />
                <span className="text-sm">{shift.date}, {shift.time}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: shift.urgent ? "rgba(255,255,255,0.2)" : undefined }}>
              <div>
                <div className={`text-sm mb-1 ${shift.urgent ? "text-white/80" : "text-muted-foreground"}`}>
                  Ставка
                </div>
                <div className={`text-3xl ${shift.urgent ? "text-white" : "text-primary"}`}>
                  {shift.rate} ₽/час
                </div>
              </div>
              <div className="text-right">
                <div className={`text-sm mb-1 ${shift.urgent ? "text-white/80" : "text-muted-foreground"}`}>
                  Осталось мест
                </div>
                <div className={`flex items-center gap-1 justify-end ${shift.urgent ? "text-white" : ""}`}>
                  <Users className="w-5 h-5" />
                  <span className="text-xl">{shift.spots}</span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
