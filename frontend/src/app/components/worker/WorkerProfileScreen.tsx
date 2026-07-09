import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star, Award, FileCheck, Briefcase as BriefcaseIcon, Settings, LogOut, ChevronRight,
  Shield, AlertTriangle, Phone, MessageCircle, Heart, Sparkles,
  ShieldCheck, Gem, MapPinned, MoonStar
} from "lucide-react";
import { toast } from "sonner";
import { TabBar } from "../shared/TabBar";
import { initialResumes, loadResumes, type ResumeItem } from "../../lib/resumes";
import { fetchTaxpayerStatus } from "../../features/taxpayer-status/api";
import type { TaxpayerStatusResponse } from "../../features/taxpayer-status/types";
import { getWorkerProfile } from "../../features/worker/api";
import { getImageUrl } from "../../lib/image";
import { useAuth } from "../../contexts/AuthContext";

const achievements = [
  { id: 1, title: "Новичок", icon: Sparkles, earned: true },
  { id: 2, title: "Надежный", icon: Star, earned: true },
  { id: 3, title: "Профессионал", icon: Gem, earned: false },
  { id: 4, title: "Без отмен", icon: ShieldCheck, earned: true },
  { id: 5, title: "Звезда района", icon: MapPinned, earned: true },
  { id: 6, title: "Ночная сова", icon: MoonStar, earned: false },
];

const reviews = [
  { id: 1, company: "Coffee Lab", rating: 5, text: "Отличный сотрудник! Приятно работать.", date: "1 июня 2026", logo: "☕" },
  { id: 2, company: "Burger King", rating: 5, text: "Пунктуальный и ответственный. Рекомендую!", date: "31 мая 2026", logo: "🍔" },
  { id: 3, company: "Wildberries", rating: 4, text: "Хорошо справился с задачами.", date: "30 мая 2026", logo: "📦" },
];

const violations = [
  { id: 1, type: "late", label: "Опоздание на смену", date: "15 апр 2026", status: "closed", statusLabel: "Закрыто" },
];

const favoriteEmployers = [
  { name: "Starbucks", rating: 4.9, logo: "/employer-logos/logo-1.webp" },
  { name: "Coffee Lab", rating: 4.8, logo: "/employer-logos/logo-2.webp" },
];

const monthlyHoursLimit = 60;
const monthlyEmployerHours = [
  { company: "Coffee Lab", hours: 24, shifts: 3, logo: "/employer-logos/logo-2.webp" },
  { company: "Burger King", hours: 18, shifts: 2, logo: "/employer-logos/logo-1.webp" },
  { company: "Wildberries", hours: 12, shifts: 2, logo: "/employer-logos/logo-3.webp" },
];

export function WorkerProfileScreen() {
  document.title = "GIGO - Worker Profile";

  const navigate = useNavigate();
  const { logout, session } = useAuth();
  const isEmployerViewer = localStorage.getItem("userRole") === "employer";
  const [showViolations, setShowViolations] = useState(false);
  const [resumes, setResumes] = useState<ResumeItem[]>(initialResumes);
  const [isTaxpayerExpanded, setIsTaxpayerExpanded] = useState(false);
  const [inn, setInn] = useState("");
  const [savedInn, setSavedInn] = useState<string | null>(null);
  const [taxpayerStatus, setTaxpayerStatus] = useState<TaxpayerStatusResponse | null>(null);
  const [isTaxpayerLoading, setIsTaxpayerLoading] = useState(false);
  const [profileName, setProfileName] = useState("Максим Иванов");
  const [profileLocation, setProfileLocation] = useState("Москва · Патриаршие");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    setResumes(loadResumes());
  }, []);

  useEffect(() => {
    if (!session || isEmployerViewer) {
      return;
    }

    let isCancelled = false;

    const loadProfile = async () => {
      try {
        const profile = await getWorkerProfile(session.user.id);
        if (isCancelled) {
          return;
        }

        const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim();
        if (fullName) {
          setProfileName(fullName);
        }

        if (profile.city?.trim()) {
          setProfileLocation(profile.city.trim());
        }

        setProfileAvatarUrl(profile.avatar_url);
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
  }, [isEmployerViewer, session]);

  useEffect(() => {
    const storedInn = localStorage.getItem("workerTaxpayerInn");
    const storedStatus = localStorage.getItem("workerTaxpayerStatus");

    if (storedInn) {
      setInn(storedInn);
      setSavedInn(storedInn);
      setIsTaxpayerExpanded(true);
    }

    if (storedStatus) {
      try {
        setTaxpayerStatus(JSON.parse(storedStatus) as TaxpayerStatusResponse);
      } catch {
        localStorage.removeItem("workerTaxpayerStatus");
      }
    }
  }, []);

  const taxpayerBadge = useMemo(() => {
    if (!taxpayerStatus) {
      return { dot: "bg-muted-foreground/40", label: "Не подключен", card: "bg-muted" };
    }

    if (taxpayerStatus.status === "active") {
      return { dot: "bg-green-500", label: taxpayerStatus.title, card: "bg-green-50" };
    }

    if (taxpayerStatus.status === "inactive") {
      return { dot: "bg-red-500", label: taxpayerStatus.title, card: "bg-red-50" };
    }

    return { dot: "bg-amber-500", label: taxpayerStatus.title, card: "bg-amber-50" };
  }, [taxpayerStatus]);

  const handleTaxpayerSave = async () => {
    const normalizedInn = inn.replace(/\D/g, "");

    if (!/^\d{10,12}$/.test(normalizedInn)) {
      toast.error("Введите корректный ИНН из 10 или 12 цифр");
      return;
    }

    setIsTaxpayerLoading(true);

    try {
      const status = await fetchTaxpayerStatus(normalizedInn);
      setInn(normalizedInn);
      setSavedInn(normalizedInn);
      setTaxpayerStatus(status);
      localStorage.setItem("workerTaxpayerInn", normalizedInn);
      localStorage.setItem("workerTaxpayerStatus", JSON.stringify(status));
      toast.success("ИНН сохранён");
    } catch {
      toast.error("Не удалось проверить статус самозанятости");
    } finally {
      setIsTaxpayerLoading(false);
    }
  };

  const violationStatusColor = (status: string) => {
    if (status === "closed") return "bg-green-50 text-green-700";
    if (status === "reviewing") return "bg-yellow-50 text-yellow-700";
    return "bg-red-50 text-red-700";
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem("userRole");
    navigate("/role-selection", { replace: true });
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Hero */}
        <div className="bg-muted px-6 pt-12 pb-8 rounded-b-[32px]">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-24 h-24 rounded-full bg-card flex items-center justify-center text-5xl flex-shrink-0 overflow-hidden ring-2 ring-border">
              {profileAvatarUrl ? (
                <img src={getImageUrl(profileAvatarUrl)} alt="Аватар" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-card text-5xl">👤</div>
              )}
            </div>
            <div className="flex-1 pt-2">
              <h1 className="text-2xl mb-1">{profileName}</h1>
              <p className="text-muted-foreground mb-1 text-sm">{profileLocation}</p>
            </div>
          </div>

          <div className="space-y-3 mb-4">
            <div className="grid grid-cols-3 gap-3 mb-3">
              <div className="bg-card rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Star className="w-4 h-4 text-[#FF6B00] fill-[#FF6B00]" />
                  <span className="text-muted-foreground text-sm">Рейтинг</span>
                </div>
                <div className="text-2xl">4.8</div>
              </div>
              <div className="bg-card rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <BriefcaseIcon className="w-4 h-4 text-[#FF6B00]" />
                  <span className="text-muted-foreground text-sm">Смены</span>
                </div>
                <div className="text-2xl">147</div>
              </div>
              <div className="bg-card rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-4 h-4 text-[#FF6B00]" />
                  <span className="text-muted-foreground text-sm">Баллы</span>
                </div>
                <div className="text-2xl">128</div>
              </div>
            </div>
          </div>

          {/* Reliability mini */}
          <div className="bg-card rounded-2xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-[#FF6B00]" />
              <span className="text-sm">Надёжность</span>
              <span className="ml-auto font-semibold">94%</span>
            </div>
            <div className="w-full h-1.5 bg-background rounded-full overflow-hidden">
              <div className="h-full w-[94%] bg-[#FF6B00] rounded-full" />
            </div>
          </div>

        </div>

        <div className="px-6 py-10 bg-card space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 bg-muted rounded-2xl">
              <div className="mb-1 text-muted-foreground">
                <span className="text-sm whitespace-nowrap">Серия</span>
              </div>
              <div className="text-xl">7 дней</div>
            </div>
            <div className="p-4 bg-muted rounded-2xl">
              <div className="mb-1 text-muted-foreground">
                <span className="text-sm whitespace-nowrap">№В топе</span>
              </div>
              <div className="text-xl">#4</div>
            </div>
            <div className="p-4 bg-muted rounded-2xl">
              <div className="mb-1 text-muted-foreground">
                <span className="text-sm whitespace-nowrap">Уровень</span>
              </div>
              <div className="text-xl">Эксперт</div>
            </div>
          </div>

          {!isEmployerViewer && (
            <div className="rounded-2xl bg-muted p-4">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <div className="text-base">Работодатели в этом месяце</div>
                  <div className="text-sm text-muted-foreground">У одного работодателя — не более {monthlyHoursLimit} часов в месяц</div>
                </div>
              </div>

              <div className="space-y-3">
                {monthlyEmployerHours.map((employer) => {
                  const progress = Math.min((employer.hours / monthlyHoursLimit) * 100, 100);
                  return (
                    <div key={employer.company} className="rounded-2xl bg-card p-4">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-muted ring-1 ring-black/5">
                            <img src={employer.logo} alt={employer.company} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <div className="font-medium">{employer.company}</div>
                            <div className="text-sm text-muted-foreground">{employer.shifts} смен в этом месяце</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl">{employer.hours} ч</div>
                          <div className="text-xs text-muted-foreground">Осталось {monthlyHoursLimit - employer.hours} ч</div>
                        </div>
                      </div>

                      <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-[#FF6B00]"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>0 ч</span>
                        <span>Лимит {monthlyHoursLimit} ч</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Documents */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-muted rounded-2xl">
              <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                <FileCheck className="w-5 h-5" />
                <span className="text-sm">Медкнижка</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-sm">Действительна</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsTaxpayerExpanded((current) => !current)}
              className={`w-full rounded-2xl p-4 text-left transition-colors ${taxpayerBadge.card}`}
            >
              <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                <BriefcaseIcon className="w-5 h-5" />
                <span className="text-sm">Самозанятый</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${taxpayerBadge.dot}`} />
                <span className="text-sm">{taxpayerBadge.label}</span>
              </div>
              {savedInn && <div className="mt-2 text-xs text-muted-foreground">ИНН: {savedInn}</div>}
              {taxpayerStatus?.description && (
                <div className="mt-2 text-xs text-muted-foreground">{taxpayerStatus.description}</div>
              )}
            </button>
          </div>

          {isTaxpayerExpanded && (
            <div className="rounded-2xl bg-muted p-4">
              <div className="mb-3 text-sm text-muted-foreground">
                Укажите ИНН, чтобы проверить и показать статус самозанятости.
              </div>
              <div className="flex gap-3">
                <input
                  value={inn}
                  onChange={(event) => setInn(event.target.value)}
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="Введите ИНН"
                  className="h-12 flex-1 rounded-2xl border border-border bg-card px-4 text-sm outline-none transition focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleTaxpayerSave}
                  disabled={isTaxpayerLoading}
                  className="h-12 rounded-2xl bg-primary px-4 text-sm text-primary-foreground disabled:opacity-60"
                >
                  {isTaxpayerLoading ? "Проверяем..." : "Сохранить"}
                </button>
              </div>
            </div>
          )}

        </div>

        <div className="h-3 bg-background" />

        <div className="px-6 py-6 bg-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl">Резюме</h3>
            <button
              onClick={() => navigate("/worker/profile/resumes/new")}
              className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground shadow-lg"
            >
              Создать
            </button>
          </div>
          <div className="space-y-3">
            {resumes.map((resume) => (
              <button
                key={resume.id}
                onClick={() => navigate(`/worker/profile/resumes/${resume.id}`)}
                className="flex w-full items-center justify-between rounded-2xl bg-muted p-4 text-left transition-all hover:bg-muted/80"
              >
                <div>
                  <div className="mb-1 text-sm font-medium">{resume.title}</div>
                  <div className="text-xs text-muted-foreground">{resume.updatedAt}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-card px-2.5 py-1 text-xs text-muted-foreground">{resume.status}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="h-3 bg-background" />

        {/* Achievements */}
        <div className="px-6 py-6 bg-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl">Достижения</h3>
            <button onClick={() => navigate("/worker/gamification")} className="text-primary flex items-center gap-1 text-sm">
              <span>Все рейтинги</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="-mx-6 overflow-x-auto px-6 pb-2 scrollbar-hide">
            <div className="flex gap-3 min-w-max">
              {achievements.map((a) => {
                const Icon = a.icon;
                return (
                    <div
                      key={a.id}
                      className="flex w-[132px] flex-col items-center rounded-2xl bg-muted p-4 text-center"
                    >
                    <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-2xl ${a.earned ? "bg-[#FF6B00]/12 text-[#FF6B00]" : "bg-card text-muted-foreground border border-border"}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="text-sm">{a.title}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 p-3 bg-yellow-50 rounded-2xl flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div className="flex-1 text-sm">
              <div className="text-yellow-700">Новое достижение доступно!</div>
              <div className="text-xs text-yellow-600">Выполните 3 смены подряд без опозданий</div>
            </div>
          </div>
        </div>

        <div className="h-3 bg-background" />

        {/* Violations */}
        <div className="px-6 py-6 bg-card">
          <button
            onClick={() => setShowViolations(!showViolations)}
            className="flex items-center justify-between w-full mb-2"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <h3 className="text-xl">Нарушения</h3>
              {violations.length > 0 && (
                <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs">{violations.length}</span>
              )}
            </div>
            <ChevronRight className={`w-5 h-5 text-muted-foreground transition-transform ${showViolations ? "rotate-90" : ""}`} />
          </button>
          {showViolations && (
            <div className="space-y-2 mt-3">
              {violations.length === 0 ? (
                <div className="p-4 bg-green-50 rounded-2xl text-sm text-green-700 text-center">
                  Нарушений нет — отличный показатель! 🎉
                </div>
              ) : violations.map((v) => (
                <div key={v.id} className="p-4 bg-muted rounded-2xl">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="text-sm font-medium">{v.label}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{v.date}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${violationStatusColor(v.status)}`}>
                      {v.statusLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="h-3 bg-background" />

        {/* Favourite employers */}
        <div className="px-6 py-6 bg-card">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
            <h3 className="text-xl">Избранные работодатели</h3>
          </div>
          <div className="flex gap-3">
            {favoriteEmployers.map((e) => (
              <div key={e.name} className="flex-1 bg-muted rounded-2xl p-3 text-center">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-card ring-1 ring-black/5">
                  <img src={e.logo} alt={e.name} className="h-full w-full object-cover" />
                </div>
                <div className="text-sm mb-1">{e.name}</div>
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                  {e.rating}
                </div>
              </div>
            ))}
            <button className="flex-1 bg-muted rounded-2xl p-3 flex flex-col items-center justify-center text-muted-foreground">
              <span className="text-2xl mb-1">+</span>
              <span className="text-xs">Добавить</span>
            </button>
          </div>
        </div>

        <div className="h-3 bg-background" />

        {/* Reviews */}
        <div className="px-6 py-6 bg-card">
          <h3 className="text-xl mb-4">Отзывы работодателей</h3>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="p-4 bg-muted rounded-2xl">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-card flex items-center justify-center text-2xl flex-shrink-0">
                    {review.logo}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-1">
                      <h4>{review.company}</h4>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < review.rating ? "text-yellow-500 fill-yellow-500" : "text-border"}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.date}</p>
                  </div>
                </div>
                <p className="text-sm">{review.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="h-3 bg-background" />

        {/* Settings */}
        <div className="px-6 py-6 bg-card space-y-2">
          <button
            onClick={() => navigate("/worker/profile/settings")}
            className="w-full flex items-center justify-between p-4 hover:bg-muted rounded-2xl transition-all"
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-muted-foreground" />
              <span>Настройки</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between p-4 hover:bg-muted rounded-2xl transition-all text-destructive"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5" />
              <span>Выйти из аккаунта</span>
            </div>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <TabBar />
    </div>
  );
}
