import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, TrendingUp, Users, CheckCircle, Calendar, Star, Clock, MapPin } from "lucide-react";
import { EmployerTabBar } from "../shared/EmployerTabBar";
import { Skeleton } from "../ui/skeleton";
import { useAuth } from "../../contexts/AuthContext";
import { getEmployerProfile } from "../../features/employer/api";
import { listEmployerShifts } from "../../features/shifts/api";
import { confirmShiftApplicant, listRecentShiftApplicants } from "../../features/shift-applications/api";
import { formatShiftDateLabel, formatShiftTimeRange, groupEmployerShiftStatus } from "../../features/shifts/utils";
import type { Shift } from "../../features/shifts/types";
import { getImageUrl } from "../../lib/image";
import type { RecentShiftApplicant } from "../../features/shift-applications/types";

const todayWorkers = [
  {
    id: 1,
    name: "Максим И.",
    position: "Бариста",
    time: "10:00-18:00",
    status: "working",
    rating: 4.8,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: 2,
    name: "Анна К.",
    position: "Официант",
    time: "12:00-22:00",
    status: "confirmed",
    rating: 5.0,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
  },
];

function formatRelativeApplicationTime(value: string) {
  const createdAt = new Date(value).getTime();
  const diffMinutes = Math.max(1, Math.round((Date.now() - createdAt) / 60000));

  if (diffMinutes < 60) {
    return `${diffMinutes} мин назад`;
  }

  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} ч назад`;
  }

  const diffDays = Math.round(diffHours / 24);
  return `${diffDays} дн назад`;
}

function ActiveShiftSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-none">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex-1">
          <Skeleton className="mb-2 h-6 w-40" />
          <Skeleton className="mb-2 h-4 w-44" />
          <Skeleton className="h-4 w-52" />
        </div>
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="mb-2 h-4 w-28" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-2 w-24 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-10 w-24 rounded-xl" />
      </div>
    </div>
  );
}

export function EmployerDashboardScreen() {
  document.title = "GIGO - Employer Dashboard";

  const navigate = useNavigate();
  const { session } = useAuth();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string | null>(null);
  const [recentApplicants, setRecentApplicants] = useState<RecentShiftApplicant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      return;
    }

    let isCancelled = false;

    const loadShifts = async () => {
      try {
        setIsLoading(true);
        const [nextShifts, profile, nextApplicants] = await Promise.all([
          listEmployerShifts(session.user.id),
          getEmployerProfile(session.user.id),
          listRecentShiftApplicants(session.user.id),
        ]);
        if (!isCancelled) {
          setShifts(nextShifts);
          setCompanyName(profile.company_name);
          setCompanyLogoUrl(getImageUrl(profile.logo_url, "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=240&q=80"));
          setRecentApplicants(nextApplicants);
        }
      } catch {
        if (!isCancelled) {
          setShifts([]);
          setRecentApplicants([]);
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
  }, [session]);

  const activeShifts = useMemo(
    () => shifts.filter((shift) => groupEmployerShiftStatus(shift) === "active").slice(0, 3),
    [shifts],
  );

  const stats = useMemo(() => {
    const publishedCount = shifts.filter((shift) => shift.status === "published").length;
    const completedCount = shifts.filter((shift) => shift.status === "completed").length;
    const activeCount = activeShifts.length;
    const totalFilled = shifts.reduce((sum, shift) => sum + shift.spots_filled, 0);

    return [
      { label: "Открыто смен", value: String(publishedCount), trend: "активно", icon: Calendar, color: "from-[#FF6B00] to-[#FF8533]" },
      { label: "Активных сотрудников", value: String(totalFilled), trend: "мест занято", icon: Users, color: "from-[#22C55E] to-[#16A34A]" },
      { label: "Смен сегодня", value: String(activeCount), trend: "в работе", icon: TrendingUp, color: "from-[#0F172A] to-[#334155]" },
      { label: "Закрыто смен", value: String(completedCount), trend: "завершено", icon: CheckCircle, color: "from-[#8B5CF6] to-[#6D28D9]" },
    ];
  }, [activeShifts.length, shifts]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <div
        className="sticky top-0 z-10 bg-muted px-6 pb-4"
        style={{ paddingTop: "calc(1rem + env(safe-area-inset-top, 0px))" }}
      >
        <div className="flex items-center justify-between">
          <div>
            {isLoading ? <Skeleton className="mb-1 h-6 w-36" /> : <h1 className="mb-0.5 text-xl text-foreground">{companyName}</h1>}
            <p className="text-sm text-muted-foreground">Панель управления</p>
          </div>
          <button
            onClick={() => navigate("/employer/profile")}
            className="h-10 w-10 overflow-hidden rounded-full border border-white/70 bg-card shadow-sm"
          >
            {isLoading || !companyLogoUrl ? (
              <Skeleton className="h-full w-full rounded-full" />
            ) : (
              <img
                src={companyLogoUrl}
                alt="Аватар компании"
                className="h-full w-full object-cover"
              />
            )}
          </button>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto px-6 pt-6"
        style={{ paddingBottom: "calc(6.5rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="grid grid-cols-2 gap-3 mb-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="rounded-2xl border border-border bg-muted p-4 text-[#374151]">
                <div className="flex items-center justify-between mb-2">
                  <Icon className="w-5 h-5 text-muted-foreground" />
                  <span className="rounded-full bg-card/80 px-2 py-1 text-xs text-muted-foreground">
                    {stat.trend}
                  </span>
                </div>
                <div className={`mb-1 text-3xl ${stat.label === "Откликов за день" ? "text-blue-500 dark:text-blue-400" : `bg-gradient-to-br ${stat.color} bg-clip-text text-transparent dark:from-white dark:to-gray-300`}`}>
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => navigate("/employer/create-shift")}
          className="w-full h-16 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:shadow-xl transition-all mb-6 flex items-center justify-center gap-2"
        >
          <Plus className="w-6 h-6" />
          <span className="text-lg">Создать смену</span>
        </button>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl">Активные смены</h2>
            <button
              onClick={() => navigate("/employer/manage-shifts")}
              className="text-primary"
            >
              Все смены →
            </button>
          </div>

          <div className="space-y-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => <ActiveShiftSkeleton key={`active-shift-skeleton-${index}`} />)
              : activeShifts.map((shift) => (
              <div key={shift.id} className="rounded-2xl border border-border bg-card p-5 shadow-none">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg mb-1">{shift.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatShiftDateLabel(shift.shift_date)}, {formatShiftTimeRange(shift.start_time, shift.end_time)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <MapPin className="w-4 h-4" />
                      {shift.location.address}
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                    {shift.spots_filled}/{shift.spots_total} мест
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Заполнено мест</div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Users className="w-5 h-5 text-primary" />
                        <span className="text-lg">{shift.spots_filled}/{shift.spots_total}</span>
                      </div>
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${(shift.spots_filled / shift.spots_total) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/employer/shifts/${shift.id}/edit`)}
                    className="px-5 py-2 bg-primary text-primary-foreground rounded-xl"
                  >
                    Открыть
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl mb-4">Сегодня работают</h2>

          <div className="space-y-3">
            {todayWorkers.map((worker) => (
              <div key={worker.id} className="rounded-2xl border border-border bg-card p-4 shadow-none">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 overflow-hidden rounded-full bg-muted flex-shrink-0">
                    <img src={worker.avatar} alt={worker.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium">{worker.name}</h4>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                        <span className="text-sm">{worker.rating}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{worker.position}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{worker.time}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs ${
                          worker.status === "working"
                            ? "bg-success/10 text-success"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {worker.status === "working" ? "На смене" : "Подтвержден"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl mb-4">Новые отклики</h2>

          <div className="space-y-3">
            {recentApplicants.map((applicant) => (
              <div key={applicant.id} className="rounded-2xl border border-border bg-card p-4 shadow-none">
                <div className="flex items-center gap-4 mb-3">
                  <div className="h-12 w-12 overflow-hidden rounded-full bg-muted flex-shrink-0">
                    {applicant.avatar_url ? (
                      <img src={getImageUrl(applicant.avatar_url, "")} alt={`${applicant.first_name} ${applicant.last_name}`.trim()} className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium">{`${applicant.first_name} ${applicant.last_name}`.trim()}</h4>
                      <span className="text-xs text-muted-foreground">{formatRelativeApplicationTime(applicant.created_at)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{applicant.shift_title}</p>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>{formatShiftDateLabel(applicant.shift_date)}</span>
                      <span>•</span>
                      <span>{formatShiftTimeRange(applicant.start_time, applicant.end_time)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      if (!session) return;
                      await confirmShiftApplicant(applicant.shift_id, session.user.id, applicant.worker_user_id);
                      navigate(`/employer/shift/${applicant.shift_id}/confirmed`);
                    }}
                    className="flex-1 h-10 bg-primary text-primary-foreground rounded-xl"
                  >
                    Пригласить
                  </button>
                  <button
                    onClick={() => navigate(`/employer/shift/${applicant.shift_id}/applicants/${applicant.worker_user_id}`)}
                    className="flex-1 h-10 bg-muted rounded-xl"
                  >
                    Профиль
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <EmployerTabBar />
    </div>
  );
}
