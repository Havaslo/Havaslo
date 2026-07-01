import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, MapPin, Clock, Phone, CheckCircle } from "lucide-react";
import { TabBar } from "../shared/TabBar";

const shifts = {
  upcoming: [
    {
      id: 1,
      title: "Бариста",
      company: "Coffee Lab",
      date: "Сегодня",
      time: "10:00-18:00",
      rate: 500,
      address: "ул. Тверская, 12",
      status: "confirmed",
      contact: "+7 (495) 123-45-67",
      logo: "☕",
    },
    {
      id: 2,
      title: "Официант",
      company: "Terrace",
      date: "Завтра",
      time: "12:00-22:00",
      rate: 600,
      address: "Кутузовский пр-т, 48",
      status: "confirmed",
      contact: "+7 (495) 234-56-78",
      logo: "🍽️",
    },
  ],
  active: [
    {
      id: 3,
      title: "Курьер",
      company: "FastDelivery",
      date: "Сегодня",
      time: "09:00-18:00",
      rate: 450,
      address: "пр-т Мира, 102",
      status: "in_progress",
      startedAt: "09:00",
      logo: "📦",
    },
  ],
  completed: [
    {
      id: 4,
      title: "Повар",
      company: "Burger King",
      date: "1 июня",
      time: "14:00-23:00",
      rate: 800,
      earned: 7200,
      rating: 5,
      logo: "🍔",
    },
    {
      id: 5,
      title: "Сотрудник склада",
      company: "Wildberries",
      date: "31 мая",
      time: "08:00-20:00",
      rate: 700,
      earned: 8400,
      rating: 4,
      logo: "📦",
    },
  ],
  cancelled: [
    {
      id: 6,
      title: "Бармен",
      company: "Sky Bar",
      date: "30 мая",
      time: "18:00-02:00",
      rate: 900,
      reason: "Отменено работодателем",
      logo: "🍸",
    },
  ],
};

export function MyShiftsScreen() {
  document.title = "GIGO - My Shifts";

  const [activeTab, setActiveTab] = useState<"upcoming" | "active" | "completed" | "cancelled">("upcoming");
  const navigate = useNavigate();

  const tabs = [
    { id: "upcoming" as const, name: "Предстоящие", count: shifts.upcoming.length },
    { id: "active" as const, name: "Активные", count: shifts.active.length },
    { id: "completed" as const, name: "Завершенные", count: shifts.completed.length },
    { id: "cancelled" as const, name: "Отмененные", count: shifts.cancelled.length },
  ];

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="border-b border-black/8 bg-white px-6 pt-6 pb-4">
        <h1 className="text-xl mb-4">Мои смены</h1>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
                className={`flex-shrink-0 rounded-full px-4 py-2 transition-all ${
                  activeTab === tab.id ? "bg-primary text-primary-foreground" : "bg-muted/70 text-foreground"
              }`}
            >
              {tab.name} {tab.count > 0 && `(${tab.count})`}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {activeTab === "upcoming" &&
          shifts.upcoming.map((shift) => (
            <div key={shift.id} className="rounded-3xl border border-border bg-white p-5">
              <div className="flex items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl mb-1">{shift.title}</h3>
                      <p className="text-muted-foreground">{shift.company}</p>
                    </div>
                    <span className="rounded-full bg-success/10 px-3 py-1 text-sm text-success">
                      Подтверждено
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{shift.date}, {shift.time}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{shift.address}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>{shift.contact}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <div className="mb-4 text-2xl text-primary">{shift.rate} ₽/час</div>
                <button
                  onClick={() => navigate(`/worker/shift/${shift.id}`)}
                  className="w-full rounded-xl bg-primary px-6 py-3 text-center text-primary-foreground"
                >
                  Открыть детали
                </button>
              </div>
            </div>
          ))}

        {activeTab === "active" &&
          shifts.active.map((shift) => (
            <div
              key={shift.id}
              className="rounded-3xl border border-green-200 bg-white p-5"
              style={{
                backgroundImage:
                  "linear-gradient(to bottom right, rgba(34, 197, 94, 0.18), rgba(34, 197, 94, 0.05))",
              }}
            >
              <div className="flex items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl mb-1">{shift.title}</h3>
                       <p className="text-muted-foreground">{shift.company}</p>
                    </div>
                     <span className="rounded-full bg-green-500 px-3 py-1 text-sm text-white animate-pulse">
                      В процессе
                    </span>
                  </div>
                </div>
              </div>

               <div className="mb-4 space-y-2 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Начало в {shift.startedAt}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{shift.address}</span>
                </div>
              </div>

               <div className="border-t border-green-200 pt-4">
                 <div className="mb-4 text-2xl text-green-600">{shift.rate} ₽/час</div>
                <button
                  onClick={() => navigate(`/worker/shift/${shift.id}/completion`)}
                   className="w-full rounded-xl bg-green-500 px-6 py-3 text-white"
                >
                  Завершить смену
                </button>
              </div>
            </div>
          ))}

        {activeTab === "completed" &&
          shifts.completed.map((shift) => (
            <div key={shift.id} className="rounded-3xl border border-border bg-white p-5">
              <div className="flex items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl mb-1">{shift.title}</h3>
                      <p className="text-muted-foreground">{shift.company}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < shift.rating ? "text-[#F59E0B] fill-[#F59E0B]" : "text-border"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{shift.date}, {shift.time}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Заработано</div>
                  <div className="text-2xl text-success">+{shift.earned} ₽</div>
                </div>
                <button
                  onClick={() => navigate("/worker/catalog")}
                  className="mt-4 w-full rounded-xl bg-muted/70 px-6 py-3 text-center"
                >Повторить</button>
              </div>
            </div>
          ))}

        {activeTab === "cancelled" &&
          shifts.cancelled.map((shift) => (
            <div key={shift.id} className="rounded-3xl border border-border bg-white p-5 opacity-60">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center text-3xl flex-shrink-0">
                  {shift.logo}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl mb-1">{shift.title}</h3>
                      <p className="text-muted-foreground">{shift.company}</p>
                    </div>
                     <span className="rounded-full bg-destructive/10 px-3 py-1 text-sm text-destructive">
                      Отменено
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{shift.date}, {shift.time}</span>
                </div>
              </div>

               <div className="rounded-xl bg-muted/70 p-3">
                <p className="text-sm text-muted-foreground">{shift.reason}</p>
              </div>
            </div>
          ))}
      </div>

      <TabBar />
    </div>
  );
}
