import { ChangeEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Star, Phone, Shield, AlertTriangle, Send, MessageSquareText, MessagesSquare, ImagePlus, X } from "lucide-react";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "../ui/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const EMPLOYER_HOURS_LIMIT = 60;
const CURRENT_SHIFT_HOURS = 8;
const complaintReasons = ["Неявка на смену", "Опоздание", "Нарушение правил", "Конфликтное поведение"];

type ComplaintPhoto = {
  id: string;
  name: string;
  preview: string;
};

const applicants = [
  {
    id: 1,
    name: "Максим И.",
    age: 24,
    rating: 4.8,
    employerHours: 52,
    completedShifts: 147,
    noShows: 1,
    cancellations: 3,
    reliability: 94,
    verified: true,
    experience: "Бариста • 2 года опыта",
    phone: "+7 (999) 123-45-67",
    telegram: "@maxim_i",
    max: "maksim.i",
    sms: "+79991234567",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
    violations: [],
    badges: [],
  },
  {
    id: 2,
    name: "Анна К.",
    age: 29,
    rating: 5.0,
    employerHours: 59,
    completedShifts: 342,
    noShows: 0,
    cancellations: 1,
    reliability: 99,
    verified: true,
    experience: "Бариста • 5 лет опыта",
    phone: "+7 (999) 234-56-78",
    telegram: "@anna_k",
    max: "anna.k",
    sms: "+79992345678",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
    violations: [],
    badges: ["top"],
  },
  {
    id: 3,
    name: "Дмитрий М.",
    age: 31,
    rating: 4.2,
    employerHours: 37,
    completedShifts: 271,
    noShows: 5,
    cancellations: 22,
    reliability: 77,
    verified: true,
    experience: "Бариста • 3 года опыта",
    phone: "+7 (999) 345-67-89",
    telegram: "@dmitry_m",
    max: "dmitry.m",
    sms: "+79993456789",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80",
    violations: [{ type: "late", label: "Опоздание", date: "3 мая" }],
    badges: [],
  },
  {
    id: 4,
    name: "Елена С.",
    age: 27,
    rating: 4.9,
    employerHours: 12,
    completedShifts: 272,
    noShows: 0,
    cancellations: 4,
    reliability: 96,
    verified: true,
    experience: "Бариста • 4 года опыта",
    phone: "+7 (999) 456-78-90",
    telegram: "@elena_s",
    max: "elena.s",
    sms: "+79994567890",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=240&q=80",
    violations: [],
    badges: [],
  },
];

function ReliabilityBar({ value }: { value: number }) {
  const color = value >= 90 ? "bg-green-500" : value >= 75 ? "bg-yellow-500" : "bg-red-500";
  return (
    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${value}%` }} />
    </div>
  );
}

function HoursLimitBar({ value, limit, blocked }: { value: number; limit: number; blocked: boolean }) {
  const progress = Math.min((value / limit) * 100, 100);

  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-background/80">
      <div
        className={`h-full rounded-full transition-all ${blocked ? "bg-red-400" : "bg-primary"}`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function BadgeChip({ type }: { type: string }) {
  const map: Record<string, { label: string; color: string; icon: string }> = {
    top: { label: "Топ недели", color: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/20", icon: "🏆" },
  };
  const b = map[type];
  if (!b) return null;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${b.color}`}>
      <span>{b.icon}</span>
      {b.label}
    </span>
  );
}

export function ApplicantsScreen() {
  document.title = "GIGO - Applicants";

  const { id } = useParams();
  const navigate = useNavigate();
  const [contactOpen, setContactOpen] = useState<number | null>(null);
  const [complaintOpen, setComplaintOpen] = useState<number | null>(null);
  const [complaintReason, setComplaintReason] = useState(complaintReasons[0]);
  const [complaintDescription, setComplaintDescription] = useState("");
  const [complaintPhotos, setComplaintPhotos] = useState<ComplaintPhoto[]>([]);

  useEffect(() => {
    return () => {
      complaintPhotos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    };
  }, [complaintPhotos]);

  const resetComplaintForm = () => {
    complaintPhotos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    setComplaintPhotos([]);
    setComplaintDescription("");
    setComplaintReason(complaintReasons[0]);
  };

  const handleComplaintPhotosChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const nextPhotos = files.map((file, index) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${index}`,
      name: file.name,
      preview: URL.createObjectURL(file),
    }));

    setComplaintPhotos((current) => [...current, ...nextPhotos]);
    event.target.value = "";
  };

  const removeComplaintPhoto = (photoId: string) => {
    setComplaintPhotos((current) => {
      const photoToRemove = current.find((photo) => photo.id === photoId);
      if (photoToRemove) {
        URL.revokeObjectURL(photoToRemove.preview);
      }

      return current.filter((photo) => photo.id !== photoId);
    });
  };

  const applicantsWithLimits = applicants.map((applicant) => ({
    ...applicant,
    shiftHours: CURRENT_SHIFT_HOURS,
    remainingHours: Math.max(EMPLOYER_HOURS_LIMIT - applicant.employerHours, 0),
    projectedHours: applicant.employerHours + CURRENT_SHIFT_HOURS,
    hoursLimitReached: applicant.employerHours + CURRENT_SHIFT_HOURS > EMPLOYER_HOURS_LIMIT,
  }));

  return (
    <div className="h-screen flex flex-col bg-background">
      <EmployerPageHeader
        title="Отклики"
        subtitle={`Бариста • Сегодня 10:00–18:00 • ${CURRENT_SHIFT_HOURS} ч`}
        badge={<span className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">{applicants.length} чел.</span>}
      />

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 pb-8">
        {applicantsWithLimits.map((applicant) => (
          <div key={applicant.id} className="rounded-3xl border border-border bg-card p-5 shadow-none">
            {/* Header */}
            <div className="flex items-start gap-4 mb-4">
              <div className="relative h-16 w-16 overflow-hidden rounded-full bg-muted flex-shrink-0">
                <img src={applicant.avatar} alt={applicant.name} className="h-full w-full object-cover" />
                {applicant.violations.length > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                    !
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <h3 className="text-lg">{applicant.name}</h3>
                    <p className="text-sm text-muted-foreground">{applicant.age} года</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span className="text-lg">{applicant.rating}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {applicant.badges.map((b) => <BadgeChip key={b} type={b} />)}
                </div>
              </div>
            </div>

            {/* Reliability block */}
            <div className="bg-muted/60 rounded-2xl p-4 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-primary" />
                <span className="font-medium">Надёжность</span>
                <span className={`ml-auto text-lg font-semibold ${applicant.reliability >= 90 ? "text-green-600" : applicant.reliability >= 75 ? "text-yellow-600" : "text-red-600"}`}>
                  {applicant.reliability}%
                </span>
              </div>
              <ReliabilityBar value={applicant.reliability} />
              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                <div>
                  <div className="text-base text-green-600">{applicant.completedShifts}</div>
                  <div className="text-xs text-muted-foreground">Завершено</div>
                </div>
                <div>
                  <div className="text-base text-red-500">{applicant.noShows}</div>
                  <div className="text-xs text-muted-foreground">Невыходов</div>
                </div>
                <div>
                  <div className="text-base text-yellow-600">{applicant.cancellations}</div>
                  <div className="text-xs text-muted-foreground">Отмен</div>
                </div>
              </div>
            </div>

            {/* Violations */}
            {applicant.violations.length > 0 && (
              <div className="mb-4 space-y-2">
                {applicant.violations.map((v, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300 ring-1 ring-red-400/20">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>{v.label} · {v.date}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Documents row */}
            <div className="mb-4">
              <div className={`rounded-2xl p-4 ${applicant.hoursLimitReached ? "bg-red-500/18 ring-1 ring-red-500/30" : "bg-muted"}`}>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Отработано у вас</div>
                    <div className={`text-2xl ${applicant.hoursLimitReached ? "text-red-700 dark:text-red-300" : "text-primary"}`}>{applicant.employerHours} ч</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground mb-1">После этой смены</div>
                    <div className={`text-lg ${applicant.hoursLimitReached ? "text-red-700 dark:text-red-300" : "text-foreground"}`}>{applicant.projectedHours} ч</div>
                  </div>
                </div>

                <HoursLimitBar value={applicant.employerHours} limit={EMPLOYER_HOURS_LIMIT} blocked={applicant.hoursLimitReached} />

                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>0 ч</span>
                  <span>{EMPLOYER_HOURS_LIMIT} ч</span>
                </div>

                <div className={`mt-3 text-xs ${applicant.hoursLimitReached ? "text-red-700 dark:text-red-300" : "text-muted-foreground"}`}>
                  {applicant.hoursLimitReached
                    ? `С этой сменой будет ${applicant.projectedHours} ч — выбрать работника нельзя`
                    : `До лимита осталось ${applicant.remainingHours} ч`}
                </div>
              </div>
            </div>

            {applicant.hoursLimitReached && (
              <div className="mb-4 flex items-start gap-2 rounded-2xl bg-red-500/18 px-3 py-3 text-sm text-red-700 ring-1 ring-red-500/30 dark:text-red-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600 dark:text-red-300" />
                <span>После добавления этой смены лимит 60 часов будет превышен, поэтому выбрать этого работника нельзя.</span>
              </div>
            )}

            {/* Quick contact */}
            <div className="mb-4">
              <button
                onClick={() => setContactOpen(contactOpen === applicant.id ? null : applicant.id)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-transparent text-sm text-foreground"
              >
                <Phone className="w-4 h-4" />
                Связаться
              </button>

              <Drawer open={contactOpen === applicant.id} onOpenChange={(open) => setContactOpen(open ? applicant.id : null)}>
                <DrawerContent className="rounded-t-[28px] px-6 pb-8">
                  <DrawerHeader className="px-0 pt-5 pb-4 text-left">
                    <DrawerTitle className="text-lg">Связаться с {applicant.name}</DrawerTitle>
                    <DrawerDescription>Выберите удобный способ связи</DrawerDescription>
                  </DrawerHeader>

                  <div className="grid gap-3">
                    <a
                      href={`tel:${applicant.phone}`}
                      className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#22C55E] text-sm font-medium text-white"
                    >
                      <Phone className="w-4 h-4" />
                      Позвонить
                    </a>
                    <a
                      href={`https://t.me/${applicant.telegram.replace("@", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#27A7E7] text-sm font-medium text-white"
                    >
                      <Send className="w-4 h-4" />
                      Telegram
                    </a>
                    <a
                      href={`https://max.ru/${applicant.max}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#7C3AED] text-sm font-medium text-white"
                    >
                      <MessagesSquare className="w-4 h-4" />
                      Max
                    </a>
                    <a
                      href={`sms:${applicant.sms}`}
                      className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#F97316] text-sm font-medium text-white"
                    >
                      <MessageSquareText className="w-4 h-4" />
                      SMS
                    </a>
                  </div>
                </DrawerContent>
              </Drawer>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (applicant.hoursLimitReached) return;
                  navigate(`/employer/shift/${id}/confirmed`);
                }}
                disabled={applicant.hoursLimitReached}
                className={`flex-1 h-12 rounded-2xl ${applicant.hoursLimitReached ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-primary text-primary-foreground"}`}
              >
                Пригласить
              </button>
              <button
                onClick={() => navigate(`/employer/shift/${id}/applicants/${applicant.id}`)}
                className="h-12 px-4 bg-muted rounded-2xl text-sm"
              >
                Профиль
              </button>
              <button
                onClick={() => {
                  setComplaintOpen(applicant.id);
                  resetComplaintForm();
                }}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500 text-white shadow-sm"
              >
                <AlertTriangle className="w-5 h-5" />
              </button>

              <Drawer open={complaintOpen === applicant.id} onOpenChange={(open) => setComplaintOpen(open ? applicant.id : null)}>
                <DrawerContent className="max-h-[88vh] overflow-hidden rounded-t-[28px] px-6 pb-8">
                  <DrawerHeader className="px-0 pt-5 pb-4 text-left">
                    <DrawerTitle className="text-lg">Жалоба на {applicant.name}</DrawerTitle>
                    <DrawerDescription>Укажите причину обращения и добавьте описание</DrawerDescription>
                  </DrawerHeader>

                  <div className="space-y-4 overflow-y-auto pb-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium">Причина обращения</label>
                      <Select value={complaintReason} onValueChange={setComplaintReason}>
                        <SelectTrigger className="h-12 rounded-2xl border border-border bg-muted px-4 text-left text-sm">
                          <SelectValue placeholder="Выберите причину" />
                        </SelectTrigger>
                        <SelectContent>
                          {complaintReasons.map((reason) => (
                            <SelectItem key={reason} value={reason}>
                              {reason}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label htmlFor={`complaint-description-${applicant.id}`} className="mb-2 block text-sm font-medium">
                        Описание
                      </label>
                      <textarea
                        id={`complaint-description-${applicant.id}`}
                        value={complaintDescription}
                        onChange={(event) => setComplaintDescription(event.target.value)}
                        placeholder="Опишите, что произошло"
                        className="min-h-28 w-full rounded-2xl border border-border bg-muted px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-red-400"
                      />
                    </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium">Фотографии</label>
                        <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted px-4 py-3 text-sm text-foreground transition hover:border-red-300 hover:bg-red-50/40 dark:hover:bg-red-950/20">
                          <ImagePlus className="h-4 w-4" />
                          Добавить фотографии
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handleComplaintPhotosChange}
                          />
                        </label>

                        {complaintPhotos.length > 0 && (
                          <div className="mt-3 grid grid-cols-2 gap-3">
                            {complaintPhotos.map((photo) => (
                              <div key={photo.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                                <div className="relative aspect-[4/3] bg-muted">
                                  <img src={photo.preview} alt={photo.name} className="h-full w-full object-cover" />
                                  <button
                                    type="button"
                                    onClick={() => removeComplaintPhoto(photo.id)}
                                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                                    aria-label={`Удалить ${photo.name}`}
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                                <div className="truncate px-3 py-2 text-xs text-muted-foreground" title={photo.name}>
                                  {photo.name}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    <button
                      type="button"
                      onClick={() => {
                        alert(`Жалоба на ${applicant.name} отправлена на рассмотрение`);
                        setComplaintOpen(null);
                        resetComplaintForm();
                      }}
                      className="h-12 w-full rounded-2xl bg-red-500 text-sm font-medium text-white"
                    >
                      Отправить жалобу
                    </button>
                  </div>
                </DrawerContent>
              </Drawer>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
