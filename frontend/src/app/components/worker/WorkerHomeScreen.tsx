import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Flame, TrendingUp, MapPin, Clock, Heart, Users } from "lucide-react";
import { TabBar } from "../shared/TabBar";
import { Skeleton } from "../ui/skeleton";
import { listPublicShifts } from "../../features/shifts/api";
import type { Shift } from "../../features/shifts/types";
import { formatShiftDateLabel, formatShiftTimeRange, isUrgentShift } from "../../features/shifts/utils";
import { getWorkerProfile } from "../../features/worker/api";
import { getImageUrl } from "../../lib/image";
import { useAuth } from "../../contexts/AuthContext";

type ShiftCardProps = {
  shift: {
    id: number;
    title: string;
    company: string;
    rate: number;
    date: string;
    time: string;
    spots: number;
    rating: number;
  };
  urgent?: boolean;
  onClick: () => void;
};

function ShiftCard({ shift, urgent = false, onClick }: ShiftCardProps) {
  return (
    <button
      onClick={onClick}
      className={`flex-shrink-0 w-[88%] rounded-3xl p-5 transition-all text-left border bg-card ${
        urgent ? "border-red-200 dark:border-red-500/30" : "border-border"
      }`}
      style={
        urgent
          ? {
              backgroundImage:
                "linear-gradient(to bottom right, rgba(239, 68, 68, 0.2), rgba(239, 68, 68, 0.06))",
            }
          : undefined
      }
    >
      <div className="mb-4">
        <h4 className="text-xl mb-2">{shift.title}</h4>
        <div className="flex items-center gap-3 flex-wrap">
          <p className="text-muted-foreground">{shift.company}</p>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-sm text-muted-foreground">{shift.rating}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2 mb-4 text-muted-foreground">
        <div>{shift.date}</div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{shift.time}</span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4" />
          <span>{shift.spots} мест</span>
        </div>
      </div>

      <div className={`pt-4 border-t ${urgent ? "border-red-200 dark:border-red-500/30" : "border-border"}`}>
        <div className={`text-2xl mb-4 ${urgent ? "text-red-500" : "text-primary"}`}>{shift.rate} ₽/час</div>
        <div className={`w-full px-6 py-3 rounded-xl text-center ${urgent ? "bg-red-500 text-white" : "bg-primary text-primary-foreground"}`}>
          Подробнее
        </div>
      </div>
    </button>
  );
}

function ShiftCardSkeleton() {
  return (
    <div className="w-[88%] flex-shrink-0 rounded-3xl border border-border bg-card p-5">
      <div className="mb-4">
        <Skeleton className="mb-2 h-7 w-40" />
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>

      <div className="mb-4 space-y-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-20" />
      </div>

      <div className="border-t border-border pt-4">
        <Skeleton className="mb-4 h-8 w-24" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}

function EmployerCardSkeleton() {
  return (
    <div className="rounded-2xl bg-card p-4 shadow-md text-center relative">
      <Skeleton className="absolute right-2.5 top-2.5 h-10 w-10 rounded-full" />
      <Skeleton className="mx-auto mb-3 h-14 w-14 rounded-2xl" />
      <Skeleton className="mx-auto mb-1 h-4 w-20" />
      <Skeleton className="mx-auto mb-1 h-3 w-12" />
      <Skeleton className="mx-auto h-3 w-16" />
    </div>
  );
}

const topEmployers = [
  { name: "Starbucks", rating: 4.9, shifts: 247, logo: "/employer-logos/logo-1.webp", favorite: true },
  { name: "Додо Пицца", rating: 4.8, shifts: 189, logo: "/employer-logos/logo-2.webp", favorite: false },
  { name: "Яндекс Лавка", rating: 4.7, shifts: 156, logo: "/employer-logos/logo-3.webp", favorite: true },
  { name: "Burger King", rating: 4.7, shifts: 134, logo: "/employer-logos/logo-4.webp", favorite: false },
];

export function WorkerHomeScreen() {
  document.title = "GIGO - Worker Home";

  const navigate = useNavigate();
  const { session } = useAuth();
  const [favorites, setFavorites] = useState<Set<string>>(new Set(topEmployers.filter(e => e.favorite).map(e => e.name)));
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [workerName, setWorkerName] = useState("Максим");
  const [workerAvatarUrl, setWorkerAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      return;
    }

    let isCancelled = false;

    const loadProfile = async () => {
      try {
        const profile = await getWorkerProfile(session.user.id);
        if (isCancelled) {
          return;
        }

        if (profile.first_name.trim()) {
          setWorkerName(profile.first_name.trim());
        }

        setWorkerAvatarUrl(profile.avatar_url);
      } catch {
        if (isCancelled) {
          return;
        }
      }
    };

    void loadProfile();

    return () => {
      isCancelled = true;
    };
  }, [session]);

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

  const urgentShifts = useMemo(
    () =>
      shifts
        .filter(isUrgentShift)
        .slice(0, 5)
        .map((shift) => ({
          id: shift.id,
          title: shift.title,
          company: shift.company_name,
          rate: shift.hourly_rate,
          date: formatShiftDateLabel(shift.shift_date),
          time: formatShiftTimeRange(shift),
          spots: Math.max(shift.spots_total - shift.spots_filled, 0),
          rating: shift.company_rating,
        })),
    [shifts],
  );

  const nearbyShifts = useMemo(
    () =>
      [...shifts]
        .sort((a, b) => new Date(a.shift_date).getTime() - new Date(b.shift_date).getTime())
        .slice(0, 5)
        .map((shift) => ({
          id: shift.id,
          title: shift.title,
          company: shift.company_name,
          rate: shift.hourly_rate,
          date: formatShiftDateLabel(shift.shift_date),
          time: formatShiftTimeRange(shift),
          spots: Math.max(shift.spots_total - shift.spots_filled, 0),
          rating: shift.company_rating,
        })),
    [shifts],
  );

  const recommendedShifts = useMemo(
    () =>
      [...shifts]
        .sort((a, b) => {
          if (b.company_rating !== a.company_rating) {
            return b.company_rating - a.company_rating;
          }

          return b.hourly_rate - a.hourly_rate;
        })
        .slice(0, 5)
        .map((shift) => ({
          id: shift.id,
          title: shift.title,
          company: shift.company_name,
          rate: shift.hourly_rate,
          date: formatShiftDateLabel(shift.shift_date),
          time: formatShiftTimeRange(shift),
          spots: Math.max(shift.spots_total - shift.spots_filled, 0),
          rating: shift.company_rating,
        })),
    [shifts],
  );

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
          <div className="bg-[#FF6B00]/20 px-6 pt-8 pb-5 rounded-b-3xl">
            <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-[9999px] bg-[#FF6B00] flex items-center justify-center text-white text-2xl shadow-sm overflow-hidden flex-shrink-0">
              {workerAvatarUrl ? (
                <img src={getImageUrl(workerAvatarUrl, "")} alt="Аватар" className="h-full w-full object-cover" />
              ) : (
                workerName.charAt(0).toUpperCase()
              )}
            </div>
            <h2 className="text-2xl text-black dark:text-white mb-1">Добрый день, {workerName} 👋</h2>
          </div>
        </div>

        <div className="px-6 pt-6 pb-24">
          {/* Nearby shifts */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl">Смены рядом</h3>
              <button onClick={() => navigate("/worker/map")} className="flex items-center gap-1 rounded-full border border-[#FF6B00] bg-card px-3 py-1.5 text-sm text-[#FF6B00]">
                <span>Карта</span>
                <MapPin className="w-4 h-4" />
              </button>
            </div>

            {isLoading ? (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <ShiftCardSkeleton key={`nearby-skeleton-${index}`} />
                ))}
              </div>
            ) : nearbyShifts.length > 0 ? (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
                {nearbyShifts.map((shift) => (
                  <ShiftCard key={shift.id} shift={shift} onClick={() => navigate(`/worker/shift/${shift.id}`)} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-border bg-muted/40 px-5 py-6 text-sm text-muted-foreground">
                Пока нет опубликованных смен для показа в этом блоке.
              </div>
            )}

            {nearbyShifts.length >= 4 && (
              <button
                onClick={() => navigate("/worker/catalog")}
                className="mt-4 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-center shadow-sm transition-all hover:shadow-md"
              >
                Все вакансии
              </button>
            )}
          </div>

          {/* Urgent */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-6 h-6 text-red-500" />
              <h3 className="text-xl">Срочные смены</h3>
            </div>
            {isLoading ? (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <ShiftCardSkeleton key={`urgent-skeleton-${index}`} />
                ))}
              </div>
            ) : urgentShifts.length > 0 ? (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
                {urgentShifts.map((shift) => (
                  <ShiftCard key={shift.id} shift={shift} urgent onClick={() => navigate(`/worker/shift/${shift.id}`)} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-red-200 bg-red-50/70 px-5 py-6 text-sm text-red-500 dark:border-red-500/30 dark:bg-red-500/10">
                Сейчас нет смен, до начала которых осталось 24 часа или меньше.
              </div>
            )}
            {urgentShifts.length >= 4 && (
              <button
                onClick={() => navigate("/worker/catalog")}
                className="mt-4 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-center shadow-sm transition-all hover:shadow-md"
              >
                Все срочные вакансии
              </button>
            )}
          </div>

          {/* Recommended */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-6 h-6 text-primary" />
              <h3 className="text-xl">Рекомендуемые</h3>
            </div>
            {isLoading ? (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <ShiftCardSkeleton key={`recommended-skeleton-${index}`} />
                ))}
              </div>
            ) : recommendedShifts.length > 0 ? (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-6 px-6">
                {recommendedShifts.map((shift) => (
                  <ShiftCard key={shift.id} shift={shift} onClick={() => navigate(`/worker/shift/${shift.id}`)} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-border bg-muted/40 px-5 py-6 text-sm text-muted-foreground">
                Пока нет смен, которые можно показать как рекомендации.
              </div>
            )}
            {recommendedShifts.length >= 4 && (
              <button
                onClick={() => navigate("/worker/catalog")}
                className="mt-4 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-center shadow-sm transition-all hover:shadow-md"
              >
                Все рекомендованные вакансии
              </button>
            )}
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
              {isLoading
                ? Array.from({ length: 4 }).map((_, index) => <EmployerCardSkeleton key={`employer-skeleton-${index}`} />)
                : topEmployers.map((employer, index) => (
                <div
                  key={index}
                  className="bg-card rounded-2xl p-4 shadow-md text-center relative"
                >
                  <button
                    onClick={() => toggleFavorite(employer.name)}
                    className="absolute top-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-card/90 shadow-sm transition-colors"
                    aria-label={favorites.has(employer.name) ? "Убрать из избранного" : "Добавить в избранное"}
                  >
                    <Heart className={`w-5 h-5 transition-colors ${favorites.has(employer.name) ? "text-red-500 fill-red-500" : "text-muted-foreground"}`} />
                  </button>
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-card ring-1 ring-black/5">
                    <img src={employer.logo} alt={employer.name} className="h-full w-full object-cover" />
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
