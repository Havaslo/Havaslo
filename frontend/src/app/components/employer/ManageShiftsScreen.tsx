import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Clock, MapPin, Plus, Pencil } from "lucide-react";
import { EmployerTabBar } from "../shared/EmployerTabBar";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { useAuth } from "../../contexts/AuthContext";
import { listEmployerShifts } from "../../features/shifts/api";
import { formatShiftDateLabel, formatShiftTimeRange, getShiftStatusLabel, groupEmployerShiftStatus } from "../../features/shifts/utils";
import type { Shift } from "../../features/shifts/types";

export function ManageShiftsScreen() {
  document.title = "GIGO - Manage Shifts";

  const [activeTab, setActiveTab] = useState<"active" | "scheduled" | "completed">("active");
  const navigate = useNavigate();
  const { session } = useAuth();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    let isCancelled = false;

    const loadShifts = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const nextShifts = await listEmployerShifts(session.user.id);
        if (!isCancelled) {
          setShifts(nextShifts);
        }
      } catch {
        if (!isCancelled) {
          setError("Не удалось загрузить смены");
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
  }, [navigate, session]);

  const grouped = useMemo(() => ({
    active: shifts.filter((shift) => groupEmployerShiftStatus(shift) === "active"),
    scheduled: shifts.filter((shift) => groupEmployerShiftStatus(shift) === "scheduled"),
    completed: shifts.filter((shift) => groupEmployerShiftStatus(shift) === "completed"),
  }), [shifts]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <div className="bg-card">
        <EmployerPageHeader
          title="Смены"
          bottomSlot={
            <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
              <button
                onClick={() => setActiveTab("active")}
                className={`whitespace-nowrap px-4 py-2 rounded-xl ${activeTab === "active" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                Активные ({grouped.active.length})
              </button>
              <button
                onClick={() => setActiveTab("scheduled")}
                className={`whitespace-nowrap px-4 py-2 rounded-xl ${activeTab === "scheduled" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                Запланированные ({grouped.scheduled.length})
              </button>
              <button
                onClick={() => setActiveTab("completed")}
                className={`whitespace-nowrap px-4 py-2 rounded-xl ${activeTab === "completed" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                Завершенные ({grouped.completed.length})
              </button>
            </div>
          }
          rightSlot={
            <button
              onClick={() => navigate("/employer/create-shift")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"
              aria-label="Создать смену"
            >
              <Plus className="w-5 h-5" />
            </button>
          }
        />
      </div>

      <div
        className="flex-1 overflow-y-auto px-6 py-4 space-y-3"
        style={{ paddingBottom: "calc(6.5rem + env(safe-area-inset-bottom, 0px))" }}
      >
        {error && <div className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">{error}</div>}
        {isLoading && <div className="text-sm text-muted-foreground">Загружаем смены...</div>}

        {activeTab === "active" && grouped.active.map((shift) => (
          <div key={shift.id} className="rounded-2xl border border-border bg-card p-5 shadow-none">
            <div className="mb-4">
              <div className="w-full">
                <h3 className="text-lg mb-1">{shift.title}</h3>
                <div className="flex w-full items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex w-full items-center gap-1"><Clock className="w-4 h-4" />{formatShiftDateLabel(shift.shift_date)}, {formatShiftTimeRange(shift.start_time, shift.end_time)}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <MapPin className="w-4 h-4" />{shift.location.address}
                </div>
              </div>
            </div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Заполнено мест</div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1"><Users className="w-5 h-5 text-primary" /><span className="text-lg">{shift.spots_filled}/{shift.spots_total}</span></div>
                  <div className="w-24 h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${(shift.spots_filled / shift.spots_total) * 100}%` }}></div></div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">{shift.applications_count ?? 0} откликов</div>
            </div>
            <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-3">
              <button onClick={() => navigate(`/employer/shifts/${shift.id}/edit`)} className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground" aria-label="Редактировать">
                <Pencil className="h-5 w-5" />
              </button>
              <button onClick={() => navigate(`/employer/shift/${shift.id}/applicants`)} className="px-5 py-3 bg-muted rounded-xl">Отклики</button>
            </div>
          </div>
        ))}

        {activeTab === "scheduled" && grouped.scheduled.map((shift) => (
          <div key={shift.id} className="rounded-2xl border border-border bg-card p-5 shadow-none opacity-80">
            <div className="mb-4">
              <div className="w-full">
                <h3 className="text-lg mb-1">{shift.title}</h3>
                <div className="flex w-full items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex w-full items-center gap-1"><Clock className="w-4 h-4" />{formatShiftDateLabel(shift.shift_date)}, {formatShiftTimeRange(shift.start_time, shift.end_time)}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <MapPin className="w-4 h-4" />{shift.location.address}
                </div>
              </div>
            </div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Заполнено мест</div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1"><Users className="w-5 h-5 text-primary" /><span className="text-lg">{shift.spots_filled}/{shift.spots_total}</span></div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">{shift.applications_count ?? 0} откликов</div>
            </div>
            <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-3">
              <button onClick={() => navigate(`/employer/shifts/${shift.id}/edit`)} className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground" aria-label="Редактировать">
                <Pencil className="h-5 w-5" />
              </button>
              <button onClick={() => navigate(`/employer/shift/${shift.id}/applicants`)} className="px-5 py-3 bg-muted rounded-xl">Отклики</button>
            </div>
          </div>
        ))}

        {activeTab === "completed" && grouped.completed.map((shift) => (
          <div key={shift.id} className="rounded-2xl border border-border bg-card p-5 shadow-none">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg mb-1">{shift.title}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{formatShiftDateLabel(shift.shift_date)}, {formatShiftTimeRange(shift.start_time, shift.end_time)}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground mb-1">Статус</div>
                <div className="text-sm text-success">{getShiftStatusLabel(shift.status)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <EmployerTabBar />
    </div>
  );
}
