import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Star, TrendingUp, Award, Flame, Trophy, MapPin, Briefcase } from "lucide-react";

const levels = [
  { id: 1, name: "Новичок", minShifts: 0, maxShifts: 10, icon: "🌱", color: "from-slate-400 to-slate-600" },
  { id: 2, name: "Надежный", minShifts: 11, maxShifts: 50, icon: "⭐", color: "from-yellow-500 to-amber-600" },
  { id: 3, name: "Профессионал", minShifts: 51, maxShifts: 100, icon: "💎", color: "from-[#FF6B00] to-[#DC2626]" },
  { id: 4, name: "Эксперт", minShifts: 101, maxShifts: 200, icon: "🏆", color: "from-violet-500 to-purple-700" },
  { id: 5, name: "Легенда", minShifts: 201, maxShifts: Infinity, icon: "👑", color: "from-yellow-400 to-yellow-600" },
];

const achievements = [
  { id: 1, title: "Быстрый старт", description: "5 смен за неделю", icon: "⚡", progress: 5, total: 5, earned: true },
  { id: 2, title: "Пунктуальный", description: "10 смен без опозданий", icon: "⏰", progress: 10, total: 10, earned: true },
  { id: 3, title: "Любимчик", description: "50 пятизвёздочных отзывов", icon: "💫", progress: 47, total: 50, earned: false },
  { id: 4, title: "Марафонец", description: "30 дней подряд", icon: "🏃", progress: 23, total: 30, earned: false },
  { id: 5, title: "Универсал", description: "10 разных компаний", icon: "🎯", progress: 8, total: 10, earned: false },
  { id: 6, title: "Ночная сова", description: "20 ночных смен", icon: "🦉", progress: 12, total: 20, earned: false },
  { id: 7, title: "Без отмен", description: "50 смен без единой отмены", icon: "🛡️", progress: 34, total: 50, earned: false },
  { id: 8, title: "Звезда района", description: "Топ-3 по Патриаршим", icon: "📍", progress: 1, total: 1, earned: true },
];

const topWorkers = [
  { rank: 1, name: "Анна К.", rating: 5.0, shifts: 342, avatar: "👩", badge: "👑" },
  { rank: 2, name: "Дмитрий М.", rating: 4.9, shifts: 298, avatar: "👨", badge: "🥈" },
  { rank: 3, name: "Елена С.", rating: 4.9, shifts: 276, avatar: "👩", badge: "🥉" },
  { rank: 4, name: "Максим И.", rating: 4.8, shifts: 147, avatar: "👤", highlight: true },
  { rank: 5, name: "Игорь П.", rating: 4.8, shifts: 189, avatar: "👨" },
];

const topByDistrict = [
  { rank: 1, name: "Анна К.", district: "Патриаршие", shifts: 42, avatar: "👩" },
  { rank: 2, name: "Максим И.", district: "Патриаршие", shifts: 28, avatar: "👤", highlight: true },
  { rank: 3, name: "Семён Р.", district: "Патриаршие", shifts: 21, avatar: "👨" },
];

const topByRole = [
  { rank: 1, name: "Анна К.", role: "Бариста", rating: 5.0, shifts: 142, avatar: "👩" },
  { rank: 2, name: "Максим И.", role: "Бариста", rating: 4.8, shifts: 87, avatar: "👤", highlight: true },
  { rank: 3, name: "Катя Н.", role: "Бариста", rating: 4.7, shifts: 63, avatar: "👩" },
];

const newAchievement = { title: "Без отмен 30 дней", icon: "🛡️", date: "Сегодня" };

export function GamificationScreen() {
  document.title = "GIGO - Gamification";

  const navigate = useNavigate();
  const [tab, setTab] = useState<"week" | "district" | "role">("week");
  const currentShifts = 147;
  const currentLevel = levels.find(l => currentShifts >= l.minShifts && currentShifts <= l.maxShifts) || levels[0];
  const nextLevel = levels.find(l => l.minShifts > currentShifts);
  const currentStars = 128;

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="bg-gradient-to-br from-[#FF6B00] to-[#FF8533] px-6 pt-8 pb-4 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl text-white">Достижения и рейтинги</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-10">
        {/* New achievement banner */}
        <div className="flex items-center gap-3 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-2xl p-4 mb-6 text-white shadow-lg">
          <div className="text-3xl">{newAchievement.icon}</div>
          <div className="flex-1">
            <div className="text-xs text-white/80 mb-0.5">Новое достижение разблокировано!</div>
            <div className="font-medium">{newAchievement.title}</div>
          </div>
          <div className="text-xs text-white/80">{newAchievement.date}</div>
        </div>

        {/* Level card */}
        <div className={`bg-gradient-to-br ${currentLevel.color} rounded-3xl p-5 shadow-2xl text-white mb-6`}>
          <div className="text-center mb-4">
            <div className="text-5xl mb-2">{currentLevel.icon}</div>
            <h2 className="text-xl mb-1">{currentLevel.name}</h2>
            <p className="text-white/80 text-sm">Уровень {currentLevel.id} из {levels.length}</p>
          </div>

          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white/80">
                {nextLevel ? `До «${nextLevel.name}»` : "Максимальный уровень"}
              </span>
              {nextLevel && <span className="text-xs">{currentShifts} / {nextLevel.minShifts} смен</span>}
            </div>
            {nextLevel && (
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${(currentShifts / nextLevel.minShifts) * 100}%` }}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-2 text-center">
              <Star className="w-3 h-3 fill-white mx-auto mb-1" />
              <div className="text-lg mb-0.5">4.8</div>
              <div className="text-xs text-white/80">Рейтинг</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-2 text-center">
              <TrendingUp className="w-3 h-3 mx-auto mb-1" />
              <div className="text-lg mb-0.5">{currentShifts}</div>
              <div className="text-xs text-white/80">Смен</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-2 text-center">
              <div className="text-lg mb-0.5">⭐ {currentStars}</div>
              <div className="text-xs text-white/80">Звёзды</div>
            </div>
          </div>
        </div>

        {/* Streak */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-6 h-6 text-primary" />
            <h3 className="text-xl">Серия выходов</h3>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-4xl text-primary mb-1">7 дней</div>
                <p className="text-muted-foreground text-sm">Текущая серия без отмен</p>
                <p className="text-xs text-muted-foreground mt-1">Рекорд: 23 дня 🏅</p>
              </div>
              <div className="text-6xl">🔥</div>
            </div>
            <div className="flex gap-1.5 mb-3">
              {[...Array(7)].map((_, i) => (
                <div key={i} className="flex-1 h-2 bg-primary rounded-full" />
              ))}
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex-1 h-2 bg-muted rounded-full" />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Ещё 3 смены — и вы достигнете 10 дней подряд!</p>
          </div>
        </div>

        {/* Achievements grid */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-6 h-6 text-primary" />
            <h3 className="text-xl">Значки</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((a) => (
              <div
                key={a.id}
                className={`bg-white rounded-2xl p-3 shadow-lg ${a.earned ? "border-2 border-primary" : "opacity-60"}`}
              >
                <div className="flex items-start gap-2 mb-2">
                  <div className="text-2xl flex-shrink-0">{a.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm mb-0.5 truncate">{a.title}</h4>
                    <p className="text-[10px] leading-tight text-muted-foreground line-clamp-2">{a.description}</p>
                  </div>
                  {a.earned && <span className="text-green-500 text-xs flex-shrink-0">✓</span>}
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${a.earned ? "bg-green-500" : "bg-primary"}`}
                    style={{ width: `${(a.progress / a.total) * 100}%` }}
                  />
                </div>
                <div className="text-[10px] text-muted-foreground mt-1 text-right">{a.progress}/{a.total}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboards */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-6 h-6 text-primary" />
            <h3 className="text-xl">Рейтинги</h3>
          </div>

          {/* Tab switcher */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            <button
              onClick={() => setTab("week")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm flex-shrink-0 transition-all ${tab === "week" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Топ недели
            </button>
            <button
              onClick={() => setTab("district")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm flex-shrink-0 transition-all ${tab === "district" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              <MapPin className="w-3.5 h-3.5" />
              По району
            </button>
            <button
              onClick={() => setTab("role")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm flex-shrink-0 transition-all ${tab === "role" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              По должности
            </button>
          </div>

          <div className="bg-white rounded-3xl p-4 shadow-lg space-y-2">
            {tab === "week" && topWorkers.map((w) => (
              <div
                key={w.rank}
                className={`flex items-center gap-3 p-3 rounded-2xl ${w.highlight ? "bg-primary/10 border-2 border-primary" : "bg-muted"}`}
              >
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center relative flex-shrink-0">
                  <span className="text-xl">{w.avatar}</span>
                  {w.badge && <div className="absolute -top-1 -right-1 text-base">{w.badge}</div>}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm text-muted-foreground">#{w.rank}</span>
                    <span className={w.highlight ? "text-primary" : ""}>{w.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    {w.rating} · {w.shifts} смен
                  </div>
                </div>
                {w.highlight && <span className="text-xs text-primary">Вы</span>}
              </div>
            ))}

            {tab === "district" && (
              <>
                <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-xl mb-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  Район Патриаршие
                </div>
                {topByDistrict.map((w) => (
                  <div
                    key={w.rank}
                    className={`flex items-center gap-3 p-3 rounded-2xl ${w.highlight ? "bg-primary/10 border-2 border-primary" : "bg-muted"}`}
                  >
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xl flex-shrink-0">
                      {w.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm text-muted-foreground">#{w.rank}</span>
                        <span className={w.highlight ? "text-primary" : ""}>{w.name}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{w.shifts} смен в районе</div>
                    </div>
                    {w.highlight && <span className="text-xs text-primary">Вы</span>}
                  </div>
                ))}
              </>
            )}

            {tab === "role" && (
              <>
                <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-xl mb-2 text-sm text-muted-foreground">
                  <Briefcase className="w-4 h-4" />
                  Должность: Бариста
                </div>
                {topByRole.map((w) => (
                  <div
                    key={w.rank}
                    className={`flex items-center gap-3 p-3 rounded-2xl ${w.highlight ? "bg-primary/10 border-2 border-primary" : "bg-muted"}`}
                  >
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xl flex-shrink-0">
                      {w.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm text-muted-foreground">#{w.rank}</span>
                        <span className={w.highlight ? "text-primary" : ""}>{w.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        {w.rating} · {w.shifts} смен
                      </div>
                    </div>
                    {w.highlight && <span className="text-xs text-primary">Вы</span>}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* All levels roadmap */}
        <div>
          <h3 className="text-xl mb-4">Путь исполнителя</h3>
          <div className="space-y-3">
            {levels.map((l) => {
              const isCurrentLevel = l.id === currentLevel.id;
              const isPast = l.id < currentLevel.id;
              return (
                <div
                  key={l.id}
                  className={`flex items-center gap-4 p-4 rounded-2xl ${isCurrentLevel ? "bg-gradient-to-r from-primary/10 to-orange-50 border-2 border-primary" : isPast ? "bg-green-50 opacity-70" : "bg-muted opacity-50"}`}
                >
                  <div className="text-2xl">{l.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={isCurrentLevel ? "text-primary" : ""}>{l.name}</span>
                      {isCurrentLevel && <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Текущий</span>}
                      {isPast && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">✓ Пройден</span>}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {l.maxShifts === Infinity ? `${l.minShifts}+ смен` : `${l.minShifts}–${l.maxShifts} смен`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
