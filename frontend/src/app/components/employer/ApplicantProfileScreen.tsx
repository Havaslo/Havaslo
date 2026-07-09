import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Star,
  Award,
  FileCheck,
  Briefcase as BriefcaseIcon,
  ChevronRight,
  Shield,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Gem,
  MapPinned,
  MoonStar,
} from "lucide-react";

import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { getWorkerProfile } from "../../features/worker/api";
import { getImageUrl } from "../../lib/image";

const applicants = [
  {
    id: 1,
    name: "Максим И.",
    fullName: "Максим Иванов",
    rating: 4.8,
    shifts: 147,
    completedShifts: 147,
    noShows: 1,
    cancellations: 3,
    reliability: 94,
    medBook: true,
    selfEmployed: true,
    experience: "Бариста • 2 года опыта",
    location: "Москва · Патриаршие",
    points: 128,
    streak: "7 дней",
    topRank: "#4",
    level: "Эксперт",
    monthlyHoursWorked: 42,
    monthlyHoursLimit: 60,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    resumes: [
      { id: 1, title: "Бариста · сервис и касса", updatedAt: "Обновлено 2 дня назад", status: "Основное" },
      { id: 2, title: "Курьер · доставки по району", updatedAt: "Обновлено 1 неделю назад", status: "Черновик" },
    ],
    achievements: [
      { id: 1, title: "Новичок", icon: Sparkles, earned: true },
      { id: 2, title: "Надежный", icon: Star, earned: true },
      { id: 3, title: "Профессионал", icon: Gem, earned: false },
      { id: 4, title: "Без отмен", icon: ShieldCheck, earned: true },
      { id: 5, title: "Звезда района", icon: MapPinned, earned: true },
      { id: 6, title: "Ночная сова", icon: MoonStar, earned: false },
    ],
    reviews: [
      { id: 1, company: "Coffee Lab", rating: 5, text: "Отличный сотрудник! Приятно работать.", date: "1 июня 2026", logo: "☕" },
      { id: 2, company: "Burger King", rating: 5, text: "Пунктуальный и ответственный. Рекомендую!", date: "31 мая 2026", logo: "🍔" },
      { id: 3, company: "Wildberries", rating: 4, text: "Хорошо справился с задачами.", date: "30 мая 2026", logo: "📦" },
    ],
    violations: [
      { id: 1, label: "Опоздание на смену", date: "15 апр 2026", status: "closed", statusLabel: "Закрыто" },
    ],
  },
  {
    id: 2,
    name: "Анна К.",
    fullName: "Анна Королёва",
    rating: 5,
    shifts: 342,
    completedShifts: 342,
    noShows: 0,
    cancellations: 1,
    reliability: 99,
    medBook: true,
    selfEmployed: true,
    experience: "Бариста • 5 лет опыта",
    location: "Москва · Тверская",
    points: 214,
    streak: "15 дней",
    topRank: "#1",
    level: "Мастер",
    monthlyHoursWorked: 58,
    monthlyHoursLimit: 60,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    resumes: [
      { id: 1, title: "Бариста · speciality coffee", updatedAt: "Обновлено вчера", status: "Основное" },
    ],
    achievements: [
      { id: 1, title: "Новичок", icon: Sparkles, earned: true },
      { id: 2, title: "Надежный", icon: Star, earned: true },
      { id: 3, title: "Профессионал", icon: Gem, earned: true },
      { id: 4, title: "Без отмен", icon: ShieldCheck, earned: true },
      { id: 5, title: "Звезда района", icon: MapPinned, earned: true },
      { id: 6, title: "Ночная сова", icon: MoonStar, earned: true },
    ],
    reviews: [
      { id: 1, company: "Coffee Lab", rating: 5, text: "Сильный специалист и очень стабильный человек.", date: "2 июня 2026", logo: "☕" },
      { id: 2, company: "Surf Coffee", rating: 5, text: "Быстро влилась в команду и помогла на пике.", date: "28 мая 2026", logo: "🌊" },
    ],
    violations: [],
  },
  {
    id: 3,
    name: "Дмитрий М.",
    fullName: "Дмитрий Мельников",
    rating: 4.2,
    shifts: 298,
    completedShifts: 271,
    noShows: 5,
    cancellations: 22,
    reliability: 77,
    medBook: true,
    selfEmployed: false,
    experience: "Бариста • 3 года опыта",
    location: "Москва · Сокол",
    points: 84,
    streak: "3 дня",
    topRank: "#18",
    level: "Опытный",
    monthlyHoursWorked: 35,
    monthlyHoursLimit: 60,
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    resumes: [
      { id: 1, title: "Бариста · касса и зал", updatedAt: "Обновлено 5 дней назад", status: "Основное" },
    ],
    achievements: [
      { id: 1, title: "Новичок", icon: Sparkles, earned: true },
      { id: 2, title: "Надежный", icon: Star, earned: false },
      { id: 3, title: "Профессионал", icon: Gem, earned: false },
      { id: 4, title: "Без отмен", icon: ShieldCheck, earned: false },
      { id: 5, title: "Звезда района", icon: MapPinned, earned: true },
      { id: 6, title: "Ночная сова", icon: MoonStar, earned: false },
    ],
    reviews: [
      { id: 1, company: "Шоколадница", rating: 4, text: "Хорошо работает, но иногда опаздывает.", date: "20 мая 2026", logo: "🍫" },
    ],
    violations: [
      { id: 1, label: "Опоздание на смену", date: "3 мая 2026", status: "closed", statusLabel: "Закрыто" },
    ],
  },
  {
    id: 4,
    name: "Елена С.",
    fullName: "Елена Смирнова",
    rating: 4.9,
    shifts: 276,
    completedShifts: 272,
    noShows: 0,
    cancellations: 4,
    reliability: 96,
    medBook: false,
    selfEmployed: true,
    experience: "Бариста • 4 года опыта",
    location: "Москва · Арбат",
    points: 176,
    streak: "11 дней",
    topRank: "#3",
    level: "Эксперт",
    monthlyHoursWorked: 49,
    monthlyHoursLimit: 60,
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80",
    resumes: [
      { id: 1, title: "Бариста · сервис и обучение стажеров", updatedAt: "Обновлено 3 дня назад", status: "Основное" },
    ],
    achievements: [
      { id: 1, title: "Новичок", icon: Sparkles, earned: true },
      { id: 2, title: "Надежный", icon: Star, earned: true },
      { id: 3, title: "Профессионал", icon: Gem, earned: true },
      { id: 4, title: "Без отмен", icon: ShieldCheck, earned: true },
      { id: 5, title: "Звезда района", icon: MapPinned, earned: true },
      { id: 6, title: "Ночная сова", icon: MoonStar, earned: false },
    ],
    reviews: [
      { id: 1, company: "Double B", rating: 5, text: "Сильный бариста и хороший контакт с гостями.", date: "29 мая 2026", logo: "☕" },
    ],
    violations: [],
  },
];

export function ApplicantProfileScreen() {
  document.title = "GIGO - Applicant Profile";

  const { applicantId } = useParams();
  const [showViolations, setShowViolations] = useState(false);
  const fallbackApplicant = applicants.find((item) => String(item.id) === applicantId) ?? applicants[0];
  const [applicant, setApplicant] = useState(fallbackApplicant);

  useEffect(() => {
    if (!applicantId) {
      return;
    }

    let isCancelled = false;

    void getWorkerProfile(Number(applicantId))
      .then((profile) => {
        if (isCancelled) {
          return;
        }

        setApplicant((current) => ({
          ...current,
          id: profile.user_id,
          name: `${profile.first_name} ${profile.last_name}`.trim() || current.name,
          fullName: [profile.first_name, profile.last_name, profile.middle_name].filter(Boolean).join(" ").trim() || current.fullName,
          experience: profile.bio || current.experience,
          location: profile.city || current.location,
          avatar: profile.avatar_url ? getImageUrl(profile.avatar_url, current.avatar) : current.avatar,
        }));
      })
      .catch(() => {
        if (isCancelled) {
          return;
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [applicantId]);
  const monthlyHoursProgress = Math.min((applicant.monthlyHoursWorked / applicant.monthlyHoursLimit) * 100, 100);

  const violationStatusColor = (status: string) => {
    if (status === "closed") return "bg-green-50 text-green-700 dark:bg-emerald-500/15 dark:text-emerald-300";
    if (status === "reviewing") return "bg-yellow-50 text-yellow-700 dark:bg-amber-500/15 dark:text-amber-300";
    return "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300";
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <EmployerPageHeader title="Профиль кандидата" subtitle={applicant.experience} />

      <div className="flex-1 overflow-y-auto pb-8">
        <div className="bg-muted px-6 pt-6 pb-8 rounded-b-[32px]">
          <div className="flex items-start gap-4 mb-6">
            <div className="h-24 w-24 overflow-hidden rounded-full bg-card text-5xl ring-2 ring-border">
              <img src={applicant.avatar} alt={applicant.fullName} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 pt-2">
              <h1 className="text-2xl mb-1">{applicant.fullName}</h1>
              <p className="text-sm text-muted-foreground mb-1">{applicant.location}</p>
              <p className="text-sm text-muted-foreground">{applicant.experience}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="rounded-2xl bg-card p-4">
              <div className="mb-1 flex items-center gap-2">
                <Star className="h-4 w-4 fill-[#FF6B00] text-[#FF6B00]" />
                <span className="text-sm text-muted-foreground">Рейтинг</span>
              </div>
              <div className="text-2xl">{applicant.rating}</div>
            </div>
            <div className="rounded-2xl bg-card p-4">
              <div className="mb-1 flex items-center gap-2">
                <BriefcaseIcon className="h-4 w-4 text-[#FF6B00]" />
                <span className="text-sm text-muted-foreground">Смены</span>
              </div>
              <div className="text-2xl">{applicant.shifts}</div>
            </div>
            <div className="rounded-2xl bg-card p-4">
              <div className="mb-1 flex items-center gap-2">
                <Award className="h-4 w-4 text-[#FF6B00]" />
                <span className="text-sm text-muted-foreground">Баллы</span>
              </div>
              <div className="text-2xl">{applicant.points}</div>
            </div>
          </div>

          <div className="rounded-2xl bg-card p-4">
            <div className="mb-2 flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#FF6B00]" />
              <span className="text-sm">Надёжность</span>
              <span className="ml-auto font-semibold">{applicant.reliability}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
              <div className="h-full rounded-full bg-[#FF6B00]" style={{ width: `${applicant.reliability}%` }} />
            </div>
          </div>
        </div>

        <div className="bg-card px-6 py-10 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-muted p-4">
              <div className="mb-1 text-muted-foreground"><span className="text-sm whitespace-nowrap">Серия</span></div>
              <div className="text-xl">{applicant.streak}</div>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <div className="mb-1 text-muted-foreground"><span className="text-sm whitespace-nowrap">№В топе</span></div>
              <div className="text-xl">{applicant.topRank}</div>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <div className="mb-1 text-muted-foreground"><span className="text-sm whitespace-nowrap">Уровень</span></div>
              <div className="text-xl">{applicant.level}</div>
            </div>
          </div>

          <div className="rounded-2xl bg-muted p-4">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <div className="text-base">Часы в этом месяце</div>
                <div className="text-sm text-muted-foreground">Лимит — не более {applicant.monthlyHoursLimit} часов в месяц</div>
              </div>
              <div className="text-right">
                <div className="text-2xl">{applicant.monthlyHoursWorked} ч</div>
                <div className="text-xs text-muted-foreground">Осталось {applicant.monthlyHoursLimit - applicant.monthlyHoursWorked} ч</div>
              </div>
            </div>
            <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-background">
              <div className="h-full rounded-full bg-[#FF6B00]" style={{ width: `${monthlyHoursProgress}%` }} />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>0 ч</span>
              <span>{applicant.monthlyHoursLimit} ч</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-muted p-4">
              <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                <FileCheck className="h-5 w-5" />
                <span className="text-sm">Медкнижка</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${applicant.medBook ? "bg-green-500" : "bg-red-500"}`} />
                <span className="text-sm">{applicant.medBook ? "Действительна" : "Нет медкнижки"}</span>
              </div>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                <BriefcaseIcon className="h-5 w-5" />
                <span className="text-sm">Самозанятый</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${applicant.selfEmployed ? "bg-green-500" : "bg-red-500"}`} />
                <span className="text-sm">{applicant.selfEmployed ? "Подключен" : "Не подключен"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="h-3 bg-background" />

        <div className="bg-card px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl">Резюме</h3>
          </div>
          <div className="space-y-3">
            {applicant.resumes.map((resume) => (
              <div key={resume.id} className="flex items-center justify-between rounded-2xl bg-muted p-4 text-left">
                <div>
                  <div className="mb-1 text-sm font-medium">{resume.title}</div>
                  <div className="text-xs text-muted-foreground">{resume.updatedAt}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-card px-2.5 py-1 text-xs text-muted-foreground">{resume.status}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-3 bg-background" />

        <div className="bg-card px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl">Достижения</h3>
          </div>
          <div className="-mx-6 overflow-x-auto px-6 pb-2 scrollbar-hide">
            <div className="flex min-w-max gap-3">
              {applicant.achievements.map((achievement) => {
                const Icon = achievement.icon;

                return (
                  <div key={achievement.id} className="flex w-[132px] flex-col items-center rounded-2xl bg-muted p-4 text-center">
                    <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-2xl ${achievement.earned ? "bg-[#FF6B00]/12 text-[#FF6B00]" : "border border-border bg-card text-muted-foreground"}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="text-sm">{achievement.title}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="h-3 bg-background" />

        <div className="bg-card px-6 py-6">
          <button onClick={() => setShowViolations(!showViolations)} className="flex w-full items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <h3 className="text-xl">Нарушения</h3>
              {applicant.violations.length > 0 && (
                <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700 dark:bg-amber-500/15 dark:text-amber-300">
                  {applicant.violations.length}
                </span>
              )}
            </div>
            <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${showViolations ? "rotate-90" : ""}`} />
          </button>
          {showViolations && (
            <div className="mt-3 space-y-2">
              {applicant.violations.length === 0 ? (
                <div className="rounded-2xl bg-green-50 p-4 text-center text-sm text-green-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                  Нарушений нет — отличный показатель! 🎉
                </div>
              ) : applicant.violations.map((violation) => (
                <div key={violation.id} className="rounded-2xl bg-muted p-4">
                  <div className="mb-2 flex items-start justify-between">
                    <div>
                      <div className="text-sm font-medium">{violation.label}</div>
                      <div className="mt-0.5 text-xs text-muted-foreground">{violation.date}</div>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${violationStatusColor(violation.status)}`}>
                      {violation.statusLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="h-3 bg-background" />

        <div className="bg-card px-6 py-6">
          <h3 className="text-xl mb-4">Отзывы работодателей</h3>
          <div className="space-y-4">
            {applicant.reviews.map((review) => (
              <div key={review.id} className="rounded-2xl bg-muted p-4">
                <div className="mb-3 flex items-start gap-3">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-card text-2xl">
                    {review.logo}
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 flex items-start justify-between">
                      <h4>{review.company}</h4>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, index) => (
                          <Star key={index} className={`h-4 w-4 ${index < review.rating ? "fill-yellow-500 text-yellow-500" : "text-border"}`} />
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
      </div>
    </div>
  );
}