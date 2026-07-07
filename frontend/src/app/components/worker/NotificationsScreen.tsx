import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TabBar } from "../shared/TabBar";

const notifications = [
  {
    id: 1,
    type: "new_shift",
    title: "Новая смена поблизости",
    description: "Бариста в Coffee Lab, 0.5 км от вас",
    time: "5 минут назад",
    unread: true,
    shiftId: 1,
  },
  {
    id: 2,
    type: "urgent",
    title: "Срочная смена!",
    description: "Повар в Burger King на сегодня, 800 ₽/час",
    time: "15 минут назад",
    unread: true,
    shiftId: 4,
  },
  {
    id: 3,
    type: "confirmation",
    title: "Подтвердите выход на смену",
    description: "Бариста в Coffee Lab завтра в 10:00",
    time: "1 час назад",
    unread: true,
  },
  {
    id: 4,
    type: "rating",
    title: "Новый отзыв",
    description: "Coffee Lab оценил вас на 5 звезд",
    time: "2 часа назад",
    unread: false,
  },
  {
    id: 5,
    type: "achievement",
    title: "Новое достижение разблокировано!",
    description: "Вы получили значок 'Пунктуальный'",
    time: "5 часов назад",
    unread: false,
  },
  {
    id: 6,
    type: "system",
    title: "Обновление профиля",
    description: "Пожалуйста, подтвердите медкнижку",
    time: "Вчера",
    unread: false,
  },
];

export function NotificationsScreen() {
  document.title = "GIGO - Notifications";

  const navigate = useNavigate();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [readAll, setReadAll] = useState(false);

  const handleNotificationClick = (notification: typeof notifications[0]) => {
    if (notification.type === "new_shift" || notification.type === "urgent") {
      navigate(`/worker/shift/${notification.shiftId}`);
    }
  };

  const visible = filter === "unread" && !readAll
    ? notifications.filter(n => n.unread)
    : notifications;

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="bg-card px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl">Уведомления</h1>
          <button onClick={() => setReadAll(true)} className="text-primary text-sm">Прочитать все</button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-xl ${filter === "all" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
          >
            Все ({notifications.length})
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-4 py-2 rounded-xl ${filter === "unread" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
          >
            Новые ({readAll ? 0 : notifications.filter(n => n.unread).length})
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {visible.map((notification) => (
          <button
            key={notification.id}
            onClick={() => handleNotificationClick(notification)}
            className={`w-full text-left rounded-2xl border border-border bg-card p-4 transition-all ${
              notification.unread ? "shadow-sm hover:shadow-md" : "shadow-sm hover:shadow-md"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <div className="flex items-start justify-between mb-1">
                  <div className="pr-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-medium">{notification.title}</h3>
                      {notification.type === "urgent" && (
                        <span className="rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-medium text-[#DC2626]">
                          Срочно
                        </span>
                      )}
                    </div>
                  </div>
                  {notification.unread && (
                    <div className="w-2 h-2 bg-[#DC2626] rounded-full mt-1.5 flex-shrink-0"></div>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-2">{notification.description}</p>
                <span className="text-xs text-muted-foreground">{notification.time}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      <TabBar />
    </div>
  );
}
