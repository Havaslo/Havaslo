import { useNavigate, useLocation } from "react-router-dom";
import { Home, Map, Briefcase, Bell, User } from "lucide-react";

export function TabBar() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: "/worker/home", icon: Home, label: "Главная" },
    { path: "/worker/map", icon: Map, label: "Карта" },
    { path: "/worker/my-shifts", icon: Briefcase, label: "Мои смены" },
    { path: "/worker/notifications", icon: Bell, label: "Уведомления", badge: true },
    { path: "/worker/profile", icon: User, label: "Профиль" },
  ];

  return (
    <div
      className="sticky bottom-0 z-20 border-t border-border bg-card/95 px-4 pt-2 text-foreground backdrop-blur supports-[backdrop-filter]:bg-card/90 flex items-center justify-between"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = location.pathname === tab.path;

        return (
          <button
            key={tab.path}
            onClick={() => navigate(tab.path)}
            className={`flex flex-col items-center gap-0.5 min-w-0 transition-colors ${
              isActive ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <div className="relative">
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
              {tab.badge && (
                <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-destructive rounded-full"></div>
              )}
            </div>
            <span className="text-[10px] leading-tight truncate max-w-[60px]">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
