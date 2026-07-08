import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Star, Briefcase, FileCheck, Phone, MessageCircle, Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";

const applicants = [
  {
    id: 1,
    name: "Максим И.",
    rating: 4.8,
    shifts: 147,
    completedShifts: 147,
    noShows: 1,
    cancellations: 3,
    reliability: 94,
    medBook: true,
    selfEmployed: true,
    verified: true,
    experience: "Бариста • 2 года опыта",
    phone: "+7 (999) 123-45-67",
    telegram: "@maxim_i",
    whatsapp: "+79991234567",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
    violations: [],
    badges: ["medbook", "selfemployed", "verified"],
  },
  {
    id: 2,
    name: "Анна К.",
    rating: 5.0,
    shifts: 342,
    completedShifts: 342,
    noShows: 0,
    cancellations: 1,
    reliability: 99,
    medBook: true,
    selfEmployed: true,
    verified: true,
    experience: "Бариста • 5 лет опыта",
    phone: "+7 (999) 234-56-78",
    telegram: "@anna_k",
    whatsapp: "+79992345678",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
    violations: [],
    badges: ["medbook", "selfemployed", "verified", "top"],
  },
  {
    id: 3,
    name: "Дмитрий М.",
    rating: 4.2,
    shifts: 298,
    completedShifts: 271,
    noShows: 5,
    cancellations: 22,
    reliability: 77,
    medBook: true,
    selfEmployed: false,
    verified: true,
    experience: "Бариста • 3 года опыта",
    phone: "+7 (999) 345-67-89",
    telegram: "@dmitry_m",
    whatsapp: "+79993456789",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80",
    violations: [{ type: "late", label: "Опоздание", date: "3 мая" }],
    badges: ["medbook", "verified"],
  },
  {
    id: 4,
    name: "Елена С.",
    rating: 4.9,
    shifts: 276,
    completedShifts: 272,
    noShows: 0,
    cancellations: 4,
    reliability: 96,
    medBook: false,
    selfEmployed: true,
    verified: true,
    experience: "Бариста • 4 года опыта",
    phone: "+7 (999) 456-78-90",
    telegram: "@elena_s",
    whatsapp: "+79994567890",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=240&q=80",
    violations: [],
    badges: ["selfemployed", "verified"],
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

function BadgeChip({ type }: { type: string }) {
  const map: Record<string, { label: string; color: string; icon: string }> = {
    medbook: { label: "Медкнижка", color: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20", icon: "🩺" },
    selfemployed: { label: "Самозанятый", color: "bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/20", icon: "📋" },
    verified: { label: "Проверен", color: "bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/20", icon: "✓" },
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

  return (
    <div className="h-screen flex flex-col bg-background">
      <EmployerPageHeader
        title="Отклики"
        subtitle="Бариста • Сегодня 10:00–18:00"
        badge={<span className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">{applicants.length} чел.</span>}
      />

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 pb-8">
        {applicants.map((applicant) => (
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
                    <p className="text-sm text-muted-foreground">{applicant.experience}</p>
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
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="rounded-xl bg-muted p-3 text-center">
                <Briefcase className="w-5 h-5 mx-auto mb-1 text-primary" />
                <div className="text-sm">{applicant.shifts}</div>
                <div className="text-xs text-muted-foreground">смен</div>
              </div>
              <div className={`rounded-xl p-3 text-center ring-1 ${applicant.medBook ? "bg-emerald-500/10 ring-emerald-400/20" : "bg-red-500/10 ring-red-400/20"}`}>
                <FileCheck className={`mx-auto mb-1 h-5 w-5 ${applicant.medBook ? "text-emerald-300" : "text-red-300"}`} />
                <div className={`text-xs ${applicant.medBook ? "text-emerald-200" : "text-red-200"}`}>{applicant.medBook ? "Есть" : "Нет"}</div>
                <div className="text-xs text-muted-foreground">Медкнижка</div>
              </div>
              <div className={`rounded-xl p-3 text-center ring-1 ${applicant.selfEmployed ? "bg-emerald-500/10 ring-emerald-400/20" : "bg-muted ring-border"}`}>
                {applicant.selfEmployed ? (
                  <CheckCircle className="mx-auto mb-1 h-5 w-5 text-emerald-300" />
                ) : (
                  <XCircle className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
                )}
                <div className="text-xs text-muted-foreground">Самозанятый</div>
              </div>
            </div>

            {/* Quick contact */}
            <div className="mb-4">
              <button
                onClick={() => setContactOpen(contactOpen === applicant.id ? null : applicant.id)}
                className="flex items-center gap-2 text-sm text-primary mb-2"
              >
                <Phone className="w-4 h-4" />
                Связаться
              </button>
              {contactOpen === applicant.id && (
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${applicant.phone}`}
                    className="flex h-10 items-center justify-center gap-2 rounded-xl bg-sky-500/10 text-sm text-sky-300 ring-1 ring-sky-400/20"
                  >
                    <Phone className="w-4 h-4" />
                    Позвонить
                  </a>
                  <a
                    href={`https://t.me/${applicant.telegram.replace("@", "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 items-center justify-center gap-2 rounded-xl bg-cyan-500/10 text-sm text-cyan-300 ring-1 ring-cyan-400/20"
                  >
                    ✈ Telegram
                  </a>
                  <a
                    href={`https://wa.me/${applicant.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-500/10 text-sm text-emerald-300 ring-1 ring-emerald-400/20"
                  >
                    💬 WhatsApp
                  </a>
                  <button
                    className="flex h-10 items-center justify-center gap-2 rounded-xl bg-muted text-sm text-muted-foreground"
                    onClick={() => alert("Чат появится в следующей версии")}
                  >
                    <MessageCircle className="w-4 h-4" />
                    Сообщение
                  </button>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/employer/shift/${id}/confirmed`)}
                className="flex-1 h-12 bg-primary text-primary-foreground rounded-2xl"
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
                onClick={() => alert(`Жалоба на ${applicant.name} отправлена на рассмотрение`)}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-300 ring-1 ring-red-400/20"
              >
                <AlertTriangle className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
