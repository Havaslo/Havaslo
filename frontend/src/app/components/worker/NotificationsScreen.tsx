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
    icon: "☕",
    color: "from-[#FF6B00] to-[#FF8533]",
    unread: true,
    shiftId: 1,
  },
  {
    id: 2,
    type: "urgent",
    title: "Срочная смена!",
    description: "Повар в Burger King на сегодня, 800 ₽/час",
    time: "15 минут назад",
    icon: "🔥",
    color: "from-[#EF4444] to-[#DC2626]",
    unread: true,
    shiftId: 4,
  },
  {
    id: 3,
    type: "confirmation",
    title: "Подтвердите выход на смену",
    description: "Бариста в Coffee Lab завтра в 10:00",
    time: "1 час назад",
    icon: "✓",
    color: "from-[#22C55E] to-[#16A34A]",
    unread: true,
  },
  {
    id: 4,
    type: "rating",
    title: "Новый отзыв",
    description: "Coffee Lab оценил вас на 5 звезд",
    time: "2 часа назад",
    icon: "⭐",
    color: "from-[#F59E0B] to-[#D97706]",
    unread: false,
  },
  {
    id: 5,
    type: "achievement",
    title: "Новое достижение разблокировано!",
    description: "Вы получили значок 'Пунктуальный'",
    time: "5 часов назад",
    icon: "🏆",
    color: "from-[#8B5CF6] to-[#6D28D9]",
    unread: false,
  },
  {
    id: 6,
    type: "system",
    title: "Обновление профиля",
    description: "Пожалуйста, подтвердите медкнижку",
    time: "Вчера",
    icon: "ℹ️",
    color: "from-[#0F172A] to-[#334155]",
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
      <div className="bg-white px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl">Уведомления</h1>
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
            className={`w-full text-left rounded-2xl p-4 shadow-md hover:shadow-lg transition-all ${
              notification.unread ? "bg-white border-2 border-primary" : "bg-white"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${notification.color} flex items-center justify-center text-2xl flex-shrink-0`}>
                {notification.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="font-medium pr-2">{notification.title}</h3>
                  {notification.unread && (
                    <div className="w-2 h-2 bg-primary rounded-full mt-1.5 flex-shrink-0"></div>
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
