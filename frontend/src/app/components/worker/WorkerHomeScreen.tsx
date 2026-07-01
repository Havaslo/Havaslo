import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Flame, TrendingUp, MapPin, Clock, Briefcase, Heart, Trophy, Zap, Coffee, UtensilsCrossed, Package, CookingPot, Martini, Dumbbell, Pizza, ShoppingBag, Utensils, Users } from "lucide-react";
import { TabBar } from "../shared/TabBar";

const nearbyShifts = [
  { id: 1, title: "Бариста", company: "Coffee Lab", rate: 500, distance: "0.5 км", time: "10:00-18:00", icon: Coffee, rating: 4.9, reliability: 96 },
  { id: 2, title: "Официант", company: "Terrace", rate: 600, distance: "1.2 км", time: "12:00-22:00", icon: UtensilsCrossed, rating: 4.7, reliability: 91 },
  { id: 3, title: "Курьер", company: "FastDelivery", rate: 450, distance: "0.8 км", time: "09:00-18:00", icon: Package, rating: 4.5, reliability: 88 },
];

const urgentShifts = [
  { id: 4, title: "Повар", company: "Burger King", rate: 800, time: "Сегодня 14:00", spots: 2, icon: CookingPot },
  { id: 5, title: "Сотрудник склада", company: "Wildberries", rate: 700, time: "Завтра 08:00", spots: 5, icon: Package },
];

const recommendedShifts = [
  { id: 6, title: "Бармен", company: "Sky Bar", rate: 900, time: "18:00-02:00", rating: 4.9, icon: Martini },
  { id: 7, title: "Администратор", company: "Fitness First", rate: 550, time: "14:00-22:00", rating: 4.7, icon: Dumbbell },
];

const topEmployers = [
  { name: "Starbucks", rating: 4.9, shifts: 247, icon: Coffee, favorite: true },
  { name: "Додо Пицца", rating: 4.8, shifts: 189, icon: Pizza, favorite: false },
  { name: "Яндекс Лавка", rating: 4.7, shifts: 156, icon: ShoppingBag, favorite: true },
  { name: "Burger King", rating: 4.7, shifts: 134, icon: Utensils, favorite: false },
];

export function WorkerHomeScreen() {
  document.title = "GIGO - Worker Home";

  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Set<string>>(new Set(topEmployers.filter(e => e.favorite).map(e => e.name)));

  const toggleFavorite = (name: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="flex-1 overflow-y-auto">
        {/* Hero */}
          <div className="bg-gradient-to-br from-[#FF6B00] to-[#FF8533] px-6 pt-8 pb-5 rounded-b-3xl">
            <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-[9999px] bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-2xl shadow-sm overflow-hidden flex-shrink-0">
              М
            </div>
            <h2 className="text-2xl text-white mb-1">Добрый день, Максим 👋</h2>
          </div>
        </div>

        <div className="px-6 pt-6 pb-24">
          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            <button
              onClick={() => navigate("/worker/gamification")}
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl text-white shadow-lg"
            >
              <Trophy className="w-6 h-6 flex-shrink-0" />
              <div className="text-left">
                <div className="text-sm">Мои достижения</div>
                <div className="text-xs text-white/80">2 новых значка</div>
              </div>
            </button>
            <button
              onClick={() => navigate("/worker/map")}
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-teal-500 to-green-600 rounded-2xl text-white shadow-lg"
            >
              <MapPin className="w-6 h-6 flex-shrink-0" />
              <div className="text-left">
                <div className="text-sm">Смены рядом</div>
                <div className="text-xs text-white/80">12 вариантов</div>
              </div>
            </button>
          </div>

          {/* Nearby shifts */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl">Смены рядом</h3>
              <button onClick={() => navigate("/worker/map")} className="text-primary flex items-center gap-1 text-sm">
                <span>Карта</span>
                <MapPin className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
              {nearbyShifts.map((shift) => (
                <button
                  key={shift.id}
                  onClick={() => navigate(`/worker/shift/${shift.id}`)}
                  className="flex-shrink-0 w-[88%] bg-background border border-border/60 rounded-3xl p-5 transition-all text-left"
                >
                  <div className="flex items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2 gap-3">
                        <div>
                          <h4 className="text-xl mb-1">{shift.title}</h4>
                          <p className="text-muted-foreground">{shift.company}</p>
                        </div>
                        <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm whitespace-nowrap">
                          ✓ {shift.reliability}%
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm text-muted-foreground">{shift.rating}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{shift.distance}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{shift.time}</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-border">
                    <div className="text-2xl text-primary mb-4">{shift.rate} ₽/час</div>
                    <div className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-xl text-center">
                      Подробнее
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={() => navigate("/worker/catalog")}
              className="mt-4 w-full rounded-2xl border border-border bg-white px-4 py-3 text-sm text-center shadow-sm transition-all hover:shadow-md"
            >
              Все вакансии
            </button>
          </div>

          {/* Urgent */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-6 h-6 text-red-500" />
              <h3 className="text-xl">Срочные смены</h3>
            </div>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
              {urgentShifts.map((shift) => (
                <button
                  key={shift.id}
                  onClick={() => navigate(`/worker/shift/${shift.id}`)}
                  className="flex-shrink-0 w-[88%] bg-red-50/40 border border-red-200 rounded-3xl p-5 transition-all text-left"
                >
                  <div className="flex items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2 gap-3">
                        <div>
                          <h4 className="text-xl mb-1">{shift.title}</h4>
                          <p className="text-muted-foreground">{shift.company}</p>
                        </div>
                        <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-sm whitespace-nowrap">
                          Срочно
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{shift.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{shift.spots} мест</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-red-200">
                    <div className="text-2xl text-red-500 mb-4">{shift.rate} ₽/час</div>
                    <div className="w-full px-6 py-3 bg-red-500 text-white rounded-xl text-center">
                      Подробнее
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Recommended */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-6 h-6 text-primary" />
              <h3 className="text-xl">Рекомендуемые</h3>
            </div>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
              {recommendedShifts.map((shift) => (
                <button
                  key={shift.id}
                  onClick={() => navigate(`/worker/shift/${shift.id}`)}
                  className="flex-shrink-0 w-[88%] bg-background border border-border/60 rounded-3xl p-5 transition-all text-left"
                >
                  <div className="flex items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2 gap-3">
                        <div>
                          <h4 className="text-xl mb-1">{shift.title}</h4>
                          <p className="text-muted-foreground">{shift.company}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm">{shift.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{shift.time}</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-border">
                    <div className="text-2xl text-primary mb-4">{shift.rate} ₽/час</div>
                    <div className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-xl text-center">
                      Подробнее
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Top employers with favorites */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl">Топ работодателей</h3>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Heart className="w-4 h-4 text-red-400 fill-red-400" />
                <span>В избранном</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {topEmployers.map((employer, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl p-4 shadow-md text-center relative"
                >
                  <button
                    onClick={() => toggleFavorite(employer.name)}
                    className="absolute top-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm transition-colors"
                    aria-label={favorites.has(employer.name) ? "Убрать из избранного" : "Добавить в избранное"}
                  >
                    <Heart className={`w-5 h-5 transition-colors ${favorites.has(employer.name) ? "text-red-500 fill-red-500" : "text-muted-foreground"}`} />
                  </button>
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF6B00]/12 text-[#FF6B00]">
                    <employer.icon className="h-7 w-7" strokeWidth={2} />
                  </div>
                  <div className="text-sm mb-1 text-center">{employer.name}</div>
                  <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1 text-center">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    <span>{employer.rating}</span>
                  </div>
                  <div className="text-xs text-muted-foreground text-center">{employer.shifts} смен</div>
                </div>
              ))}
            </div>
          </div>

          {/* Community coming soon */}
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl p-4 border border-purple-100">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🌐</span>
              <div className="flex-1">
                <div className="text-sm font-medium text-purple-800">Сообщество исполнителей</div>
                <div className="text-xs text-purple-600">Советы, истории, вопросы коллегам — скоро</div>
              </div>
              <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs flex-shrink-0">Скоро</span>
            </div>
          </div>
        </div>
      </div>

      <TabBar />
    </div>
  );
}
