import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Clock, MapPin, Plus } from "lucide-react";
import { EmployerTabBar } from "../shared/EmployerTabBar";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";

const shifts = {
  active: [
    { id: 1, title: "Бариста", date: "Сегодня", time: "10:00-18:00", filled: 2, total: 3, applicants: 5, location: "Тверская, 12" },
    { id: 2, title: "Официант", date: "Завтра", time: "12:00-22:00", filled: 1, total: 2, applicants: 8, location: "Кутузовский, 48" },
  ],
  scheduled: [
    { id: 3, title: "Курьер", date: "5 июня", time: "09:00-18:00", filled: 3, total: 5, applicants: 12, location: "Мира, 102" },
    { id: 4, title: "Повар", date: "6 июня", time: "14:00-23:00", filled: 0, total: 2, applicants: 3, location: "ТЦ Европейский" },
  ],
  completed: [
    { id: 5, title: "Бариста", date: "1 июня", time: "10:00-18:00", workers: ["Максим И.", "Анна К."], rating: 4.9 },
    { id: 6, title: "Официант", date: "31 мая", time: "12:00-22:00", workers: ["Дмитрий М."], rating: 5.0 },
  ],
};

export function ManageShiftsScreen() {
  document.title = "GIGO - Manage Shifts";

  const [activeTab, setActiveTab] = useState<"active" | "scheduled" | "completed">("active");
  const navigate = useNavigate();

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
                Активные ({shifts.active.length})
              </button>
              <button
                onClick={() => setActiveTab("scheduled")}
                className={`whitespace-nowrap px-4 py-2 rounded-xl ${activeTab === "scheduled" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                Запланированные ({shifts.scheduled.length})
              </button>
              <button
                onClick={() => setActiveTab("completed")}
                className={`whitespace-nowrap px-4 py-2 rounded-xl ${activeTab === "completed" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                Завершенные ({shifts.completed.length})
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
        {activeTab === "active" && shifts.active.map((shift) => (
          <div key={shift.id} className="rounded-2xl border border-border bg-card p-5 shadow-none">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg mb-1">{shift.title}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{shift.date}, {shift.time}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <MapPin className="w-4 h-4" />{shift.location}
                </div>
              </div>
              {shift.applicants > 0 && <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">{shift.applicants} откликов</span>}
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Заполнено мест</div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1"><Users className="w-5 h-5 text-primary" /><span className="text-lg">{shift.filled}/{shift.total}</span></div>
                  <div className="w-24 h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${(shift.filled / shift.total) * 100}%` }}></div></div>
                </div>
              </div>
              <button onClick={() => navigate(`/employer/shift/${shift.id}/applicants`)} className="px-5 py-2 bg-primary text-primary-foreground rounded-xl">Открыть</button>
            </div>
          </div>
        ))}

        {activeTab === "scheduled" && shifts.scheduled.map((shift) => (
          <div key={shift.id} className="rounded-2xl border border-border bg-card p-5 shadow-none opacity-80">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg mb-1">{shift.title}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{shift.date}, {shift.time}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <MapPin className="w-4 h-4" />{shift.location}
                </div>
              </div>
              {shift.applicants > 0 && <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">{shift.applicants} откликов</span>}
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Заполнено мест</div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1"><Users className="w-5 h-5 text-primary" /><span className="text-lg">{shift.filled}/{shift.total}</span></div>
                </div>
              </div>
              <button onClick={() => navigate(`/employer/shift/${shift.id}/applicants`)} className="px-5 py-2 bg-muted rounded-xl">Открыть</button>
            </div>
          </div>
        ))}

        {activeTab === "completed" && shifts.completed.map((shift) => (
          <div key={shift.id} className="rounded-2xl border border-border bg-card p-5 shadow-none">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg mb-1">{shift.title}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{shift.date}, {shift.time}</span>
                </div>
                <div className="mt-2">
                  <div className="text-sm text-muted-foreground mb-1">Работали:</div>
                  <div className="text-sm">{shift.workers.join(", ")}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground mb-1">Рейтинг</div>
                <div className="text-xl text-success">{shift.rating} ⭐</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <EmployerTabBar />
    </div>
  );
}
