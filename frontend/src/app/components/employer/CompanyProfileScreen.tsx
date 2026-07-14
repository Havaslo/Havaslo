import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Star, Settings, LogOut, ChevronRight, Pencil, X, Clock, Users } from "lucide-react";
import { EmployerTabBar } from "../shared/EmployerTabBar";
import { useAuth } from "../../contexts/AuthContext";
import { getEmployerProfile, updateEmployerProfile } from "../../features/employer/api";
import { readCachedEmployerProfile, writeCachedEmployerProfile } from "../../features/employer/profileStorage";
import type { EmployerProfile } from "../../features/employer/types";
import { getImageUrl } from "../../lib/image";
import { listEmployerShifts } from "../../features/shifts/api";
import type { Shift } from "../../features/shifts/types";
import { formatShiftDateLabel, formatShiftTimeRange, getShiftStatusLabel, groupEmployerShiftStatus } from "../../features/shifts/utils";

const defaultHeader = "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80";
const defaultLogo = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=320&q=80";

const reviews = [
  { id: 1, worker: "Максим И.", rating: 5, text: "Отличный работодатель, все как договаривались", date: "1 июня 2026", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80" },
  { id: 2, worker: "Анна К.", rating: 5, text: "Приятная атмосфера, вежливый персонал", date: "31 мая 2026", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80" },
  { id: 3, worker: "Дмитрий М.", rating: 4, text: "Хорошие условия работы", date: "30 мая 2026", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80" },
];

export function CompanyProfileScreen() {
  document.title = "GIGO - Company Profile";

  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [profile, setProfile] = useState<EmployerProfile | null>(() => {
    if (!session) {
      return null;
    }

    return readCachedEmployerProfile(session.user.id);
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isShiftsLoading, setIsShiftsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shiftsError, setShiftsError] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState<"overview" | "shifts">("overview");
  const [employerShifts, setEmployerShifts] = useState<Shift[]>([]);
  const [companyInfo, setCompanyInfo] = useState({
    name: profile?.company_name ?? "",
    inn: profile?.inn ?? "",
    description: profile?.description ?? "",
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

  useEffect(() => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    let isCancelled = false;

    const loadProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const nextProfile = await getEmployerProfile(session.user.id);
        if (isCancelled) {
          return;
        }
        setProfile(nextProfile);
        writeCachedEmployerProfile(nextProfile);
        setCompanyInfo({
          name: nextProfile.company_name,
          inn: nextProfile.inn,
          description: nextProfile.description ?? "",
        });
      } catch {
        if (!isCancelled) {
          setError("Не удалось загрузить профиль компании");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      isCancelled = true;
    };
  }, [navigate, session]);

  useEffect(() => {
    if (!session) {
      return;
    }

    let isCancelled = false;

    const loadShifts = async () => {
      try {
        setIsShiftsLoading(true);
        setShiftsError(null);
        const nextShifts = await listEmployerShifts(session.user.id);
        if (!isCancelled) {
          setEmployerShifts(nextShifts);
        }
      } catch {
        if (!isCancelled) {
          setShiftsError("Не удалось загрузить смены компании");
        }
      } finally {
        if (!isCancelled) {
          setIsShiftsLoading(false);
        }
      }
    };

    void loadShifts();

    return () => {
      isCancelled = true;
    };
  }, [session]);

  const locations = useMemo(() => profile?.locations ?? [], [profile]);
  const groupedShifts = useMemo(() => ({
    active: employerShifts.filter((shift) => groupEmployerShiftStatus(shift) === "active"),
    scheduled: employerShifts.filter((shift) => groupEmployerShiftStatus(shift) === "scheduled"),
    completed: employerShifts.filter((shift) => groupEmployerShiftStatus(shift) === "completed"),
  }), [employerShifts]);

  const shiftSections = [
    { key: "active" as const, title: "Активные", shifts: groupedShifts.active },
    { key: "scheduled" as const, title: "Запланированные", shifts: groupedShifts.scheduled },
    { key: "completed" as const, title: "Завершенные", shifts: groupedShifts.completed },
  ];

  const updateCompanyField = (field: keyof typeof companyInfo, value: string) => {
    setCompanyInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveCompanyInfo = async () => {
    if (!session || !profile) {
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      const nextProfile = await updateEmployerProfile(session.user.id, {
        company_name: companyInfo.name,
        inn: companyInfo.inn,
        description: companyInfo.description,
        logo_url: profile.logo_url,
        header_url: profile.header_url,
        photos: profile.photos,
      });
      setProfile(nextProfile);
      writeCachedEmployerProfile(nextProfile);
      setIsEditModalOpen(false);
    } catch {
      setError("Не удалось сохранить информацию о компании");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Загружаем профиль компании...</div>;
  }

  if (!profile) {
    return <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center text-sm text-muted-foreground">Профиль компании пока недоступен.</div>;
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="flex-1 overflow-y-auto pb-4">
        <div className="relative overflow-hidden px-6 pt-12 pb-8">
        <img
          src={getImageUrl(profile.header_url, defaultHeader)}
          alt="Шапка профиля компании"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A]/85 to-[#334155]/80" />
        <div className="relative flex items-start gap-4 mb-6">
          <div className="h-24 w-24 overflow-hidden rounded-full border border-white/20 bg-card">
            <img src={getImageUrl(profile.logo_url, defaultLogo)} alt={profile.company_name} className="h-full w-full object-cover" />
          </div>
          <div className="flex-1 text-white pt-2">
            <h1 className="text-2xl mb-2">{profile.company_name}</h1>
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-5 h-5 fill-white" />
              <span className="text-xl">{profile.rating.toFixed(1)}</span>
              <span className="text-white/60">• {profile.reviews_count} отзывов</span>
            </div>
            <div className="flex items-center gap-1 text-white/80">
              <MapPin className="w-4 h-4" />
              <span>{locations.length} точки в Москве</span>
            </div>
          </div>
        </div>
      </div>

        <div className="px-6 py-6 space-y-6">
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1">
          <button
            onClick={() => setProfileTab("overview")}
            className={`rounded-xl px-4 py-3 text-sm transition-all ${
              profileTab === "overview" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            О компании
          </button>
          <button
            onClick={() => setProfileTab("shifts")}
            className={`rounded-xl px-4 py-3 text-sm transition-all ${
              profileTab === "shifts" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            Смены
          </button>
        </div>

        {profileTab === "overview" && (
          <>
        {error && (
          <div className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="rounded-3xl border border-border bg-card p-6 shadow-none">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg">Информация о компании</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div><span className="text-muted-foreground">Название компании:</span> <span className="ml-2">{profile.company_name}</span></div>
            <div><span className="text-muted-foreground">ИНН:</span> <span className="ml-2">{profile.inn}</span></div>
            <div><span className="text-muted-foreground">Описание:</span> <span className="ml-2">{profile.description || "Описание пока не добавлено"}</span></div>
            <div><span className="text-muted-foreground">Адресов точек:</span> <span className="ml-2">{locations.length}</span></div>
            <div><span className="text-muted-foreground">На платформе с:</span> <span className="ml-2">{new Date(profile.joined_at).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}</span></div>
          </div>
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm text-foreground"
          >
            <Pencil className="h-4 w-4" />
            Редактировать
          </button>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-none">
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
            className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm text-foreground"
          >
            <Pencil className="h-4 w-4" />
            Редактировать
          </button>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-none">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg">Адреса точек</h3>
            <button
              onClick={() => navigate("/employer/profile/locations/new")}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm text-foreground"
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
                    onClick={() => navigate(`/employer/profile/locations/${location.id}/edit`)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground"
                    aria-label={`Редактировать ${location.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-none">
          <h3 className="text-lg mb-4">Отзывы исполнителей</h3>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="p-4 bg-muted rounded-2xl">
                <div className="flex items-start gap-3 mb-3">
                  <div className="h-10 w-10 overflow-hidden rounded-full bg-card">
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
            onClick={() => navigate("/employer/profile/settings")}
            className="w-full flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-none"
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-muted-foreground" />
              <span>Настройки компании</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => {
              logout();
              localStorage.removeItem("userRole");
              navigate("/role-selection", { replace: true });
            }}
            className="w-full flex items-center justify-between rounded-2xl border border-border bg-card p-4 text-destructive shadow-none"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5" />
              <span>Выйти из аккаунта</span>
            </div>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
          </>
        )}

        {profileTab === "shifts" && (
          <div className="space-y-4">
            {shiftsError && (
              <div className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
                {shiftsError}
              </div>
            )}

            <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg">Смены компании</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Откройте смену, чтобы посмотреть все детали и список исполнителей по статусу.</p>
                </div>
                <div className="rounded-2xl bg-muted px-3 py-2 text-sm text-foreground">
                  {employerShifts.length} всего
                </div>
              </div>
            </div>

            {isShiftsLoading ? (
              <div className="rounded-3xl border border-border bg-card p-5 text-sm text-muted-foreground shadow-none">
                Загружаем смены компании...
              </div>
            ) : employerShifts.length === 0 ? (
              <div className="rounded-3xl border border-border bg-card p-5 text-sm text-muted-foreground shadow-none">
                У компании пока нет созданных смен.
              </div>
            ) : (
              shiftSections.map((section) => (
                <div key={section.key} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base">{section.title}</h3>
                    <span className="text-sm text-muted-foreground">{section.shifts.length}</span>
                  </div>

                  {section.shifts.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-5 text-sm text-muted-foreground">
                      В разделе пока нет смен.
                    </div>
                  ) : (
                    section.shifts.map((shift) => (
                      <button
                        key={shift.id}
                        onClick={() => navigate(`/employer/profile/shifts/${shift.id}`)}
                        className="w-full rounded-3xl border border-border bg-card p-5 text-left shadow-none transition-all"
                      >
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div>
                            <h4 className="text-lg">{shift.title}</h4>
                            <p className="mt-1 text-sm text-muted-foreground">{shift.location.name}</p>
                          </div>
                          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
                            {getShiftStatusLabel(shift.status)}
                          </span>
                        </div>

                        <div className="space-y-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>{formatShiftDateLabel(shift.shift_date)}, {formatShiftTimeRange(shift)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>{shift.location.address}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span>{shift.spots_filled}/{shift.spots_total} мест занято</span>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                          <div className="text-xl text-primary">{shift.hourly_rate} ₽/час</div>
                          <div className="text-sm text-foreground">Открыть смену</div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
      </div>

      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-4 pb-4 pt-10">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-none">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="whitespace-nowrap text-lg">Редактирование компании</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 text-sm">
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Название компании</span>
                <input value={companyInfo.name} onChange={(e) => updateCompanyField("name", e.target.value)} className="h-11 w-full rounded-xl border border-border bg-input-background px-4 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-muted-foreground">ИНН</span>
                <input value={companyInfo.inn} onChange={(e) => updateCompanyField("inn", e.target.value)} className="h-11 w-full rounded-xl border border-border bg-input-background px-4 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Описание компании</span>
                <textarea value={companyInfo.description} onChange={(e) => updateCompanyField("description", e.target.value)} className="min-h-24 w-full rounded-xl border border-border bg-input-background px-4 py-3 outline-none" />
              </label>
              <div className="rounded-2xl bg-muted px-4 py-3 text-xs text-muted-foreground">
                Статистика компании — опубликованные смены и дата начала работы на платформе — заполняется системой автоматически и здесь не редактируется.
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={handleSaveCompanyInfo}
                  disabled={isSaving}
                  className="flex-1 rounded-2xl bg-[#111827] px-4 py-3 text-sm text-white disabled:opacity-60"
                >
                  {isSaving ? "Сохраняем..." : "Сохранить"}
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
