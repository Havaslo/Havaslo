import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Clock, MapPin, Phone, Star, Users, Wallet, BriefcaseBusiness, FileText, Shirt, ChevronRight } from "lucide-react";

import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { useAuth } from "../../contexts/AuthContext";
import { listConfirmedShiftApplicants, listShiftApplicants } from "../../features/shift-applications/api";
import type { ShiftApplicant } from "../../features/shift-applications/types";
import { getEmployerShift } from "../../features/shifts/api";
import type { Shift } from "../../features/shifts/types";
import { formatShiftDateLabel, formatShiftTimeRange, getShiftStatusLabel, groupEmployerShiftStatus } from "../../features/shifts/utils";
import { getImageUrl } from "../../lib/image";

type ParticipantCard = {
  id: number;
  name: string;
  age: number | null;
  avatar: string;
  phone: string;
  bio: string;
  rating: number;
  statusLabel: string;
};

function parseRequirements(requirements: Shift["requirements"]) {
  if (Array.isArray(requirements)) {
    return requirements;
  }

  if (typeof requirements === "string") {
    return requirements
      .split(/\r?\n|,|;/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function getParticipantsTitle(shift: Shift) {
  const groupedStatus = groupEmployerShiftStatus(shift);

  if (groupedStatus === "completed") {
    return "Были на смене";
  }

  if (groupedStatus === "active") {
    return "На смене";
  }

  return "Откликнувшиеся";
}

function getParticipantsSubtitle(shift: Shift) {
  const groupedStatus = groupEmployerShiftStatus(shift);

  if (groupedStatus === "completed") {
    return "Сотрудники, которые уже отработали эту смену.";
  }

  if (groupedStatus === "active") {
    return "Подтвержденные сотрудники, назначенные на текущую смену.";
  }

  return "Кандидаты, которые откликнулись на эту смену.";
}

function mapApplicantToParticipant(applicant: ShiftApplicant, statusLabel: string): ParticipantCard {
  const age = applicant.birth_date
    ? new Date().getFullYear() - new Date(applicant.birth_date).getFullYear()
    : null;

  return {
    id: applicant.worker_user_id,
    name: `${applicant.first_name} ${applicant.last_name}`.trim(),
    age,
    avatar: applicant.avatar_url ? getImageUrl(applicant.avatar_url, "") : "",
    phone: applicant.phone,
    bio: applicant.bio?.trim() || "Профиль исполнителя доступен для просмотра.",
    rating: 4.8,
    statusLabel,
  };
}

export function EmployerProfileShiftScreen() {
  document.title = "GIGO - Employer Shift Details";

  const { id } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [shift, setShift] = useState<Shift | null>(null);
  const [participants, setParticipants] = useState<ParticipantCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactOpenId, setContactOpenId] = useState<number | null>(null);

  useEffect(() => {
    if (!session || !id) {
      return;
    }

    let isCancelled = false;

    const loadShiftData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const currentShift = await getEmployerShift(session.user.id, Number(id));
        if (isCancelled) {
          return;
        }

        setShift(currentShift);

        const groupedStatus = groupEmployerShiftStatus(currentShift);
        const applicants = groupedStatus === "scheduled"
          ? await listShiftApplicants(currentShift.id, session.user.id)
          : await listConfirmedShiftApplicants(currentShift.id, session.user.id);

        if (isCancelled) {
          return;
        }

        const statusLabel = groupedStatus === "scheduled"
          ? "Откликнулся"
          : groupedStatus === "active"
            ? "Назначен на смену"
            : "Был на смене";

        setParticipants(applicants.map((applicant) => mapApplicantToParticipant(applicant, statusLabel)));
      } catch {
        if (!isCancelled) {
          setError("Не удалось загрузить информацию по смене");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadShiftData();

    return () => {
      isCancelled = true;
    };
  }, [id, session]);

  const requirements = useMemo(() => parseRequirements(shift?.requirements ?? null), [shift]);

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Загружаем детали смены...</div>;
  }

  if (!shift || error) {
    return <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center text-sm text-muted-foreground">{error ?? "Смена не найдена"}</div>;
  }

  const participantsTitle = getParticipantsTitle(shift);
  const participantsSubtitle = getParticipantsSubtitle(shift);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <EmployerPageHeader
        title={shift.title}
        subtitle={`${formatShiftDateLabel(shift.shift_date)} • ${formatShiftTimeRange(shift)}`}
        badge={<span className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">{getShiftStatusLabel(shift.status)}</span>}
      />

      <div className="flex-1 overflow-y-auto px-6 py-4 pb-8">
        <div className="space-y-4">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg">Полная информация о смене</h3>
                <p className="mt-1 text-sm text-muted-foreground">Все данные, которые были заполнены при создании смены.</p>
              </div>
              <button
                onClick={() => navigate(`/employer/shifts/${shift.id}/edit`)}
                className="rounded-xl border border-border bg-card px-4 py-2 text-sm text-foreground"
              >
                Редактировать
              </button>
            </div>

            <div className="grid gap-3">
              <div className="rounded-2xl bg-muted p-4">
                <div className="mb-1 text-sm text-muted-foreground">Категория</div>
                <div>{shift.category}</div>
              </div>
              <div className="rounded-2xl bg-muted p-4">
                <div className="mb-1 text-sm text-muted-foreground">Описание работы</div>
                <div className="whitespace-pre-line">{shift.description}</div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-muted p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Дата и время
                </div>
                <div className="mt-2">{formatShiftDateLabel(shift.shift_date)}</div>
                <div className="mt-1 text-sm">{formatShiftTimeRange(shift)}</div>
              </div>

              <div className="rounded-2xl bg-muted p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Wallet className="h-4 w-4" />
                  Оплата
                </div>
                <div className="mt-2 text-xl text-primary">{shift.hourly_rate} ₽/час</div>
              </div>

              <div className="rounded-2xl bg-muted p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  Точка выхода
                </div>
                <div className="mt-2">{shift.location.name}</div>
                <div className="mt-1 text-sm">{shift.location.address}</div>
              </div>

              <div className="rounded-2xl bg-muted p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  Места
                </div>
                <div className="mt-2">{shift.spots_filled} из {shift.spots_total} занято</div>
                <div className="mt-1 text-sm">Откликов: {shift.applications_count ?? participants.length}</div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-muted p-4">
                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  Требования
                </div>
                {requirements.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {requirements.map((requirement) => (
                      <span key={requirement} className="rounded-full bg-card px-3 py-1 text-sm text-foreground">
                        {requirement}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">Требования не указаны</div>
                )}
              </div>

              <div className="rounded-2xl bg-muted p-4">
                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <Shirt className="h-4 w-4" />
                  Дресс-код
                </div>
                <div>{shift.dress_code || "Не указан"}</div>
              </div>
            </div>

            {shift.photos && shift.photos.length > 0 && (
              <div className="mt-4">
                <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <BriefcaseBusiness className="h-4 w-4" />
                  Фото смены
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {shift.photos.map((photo, index) => (
                    <div key={`${photo}-${index}`} className="overflow-hidden rounded-2xl bg-muted">
                      <img src={getImageUrl(photo, photo)} alt={`Фото смены ${index + 1}`} className="h-32 w-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg">{participantsTitle}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{participantsSubtitle}</p>
              </div>
              <div className="rounded-2xl bg-muted px-3 py-2 text-sm text-foreground">
                {participants.length} чел.
              </div>
            </div>

            {participants.length === 0 ? (
              <div className="rounded-2xl bg-muted px-4 py-5 text-sm text-muted-foreground">
                Пока здесь никого нет.
              </div>
            ) : (
              <div className="space-y-3">
                {participants.map((participant) => (
                  <div key={participant.id} className="rounded-2xl bg-muted p-4">
                    <div className="flex items-start gap-3">
                      <div className="h-14 w-14 overflow-hidden rounded-full bg-card">
                        {participant.avatar ? (
                          <img src={participant.avatar} alt={participant.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-lg text-muted-foreground">
                            {participant.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-medium">{participant.name}</div>
                            <div className="mt-1 text-sm text-muted-foreground">
                              {participant.age ? `${participant.age} лет` : "Возраст не указан"}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 text-sm text-foreground">
                            <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                            {participant.rating}
                          </div>
                        </div>

                        <div className="mt-3 rounded-xl bg-card px-3 py-2 text-sm text-foreground">
                          {participant.bio}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
                            {participant.statusLabel}
                          </span>
                          <button
                            onClick={() => setContactOpenId(contactOpenId === participant.id ? null : participant.id)}
                            className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs text-foreground"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            Связаться
                          </button>
                        </div>

                        {contactOpenId === participant.id && (
                          <div className="mt-3 rounded-2xl bg-card p-3 text-sm text-foreground">
                            <div>Телефон: {participant.phone}</div>
                          </div>
                        )}

                        <button
                          onClick={() => navigate(`/employer/shift/${shift.id}/applicants/${participant.id}`)}
                          className="mt-3 flex items-center gap-2 text-sm text-primary"
                        >
                          Открыть профиль работника
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}