import { useNavigate, useLocation } from "react-router-dom";
import { Home, Briefcase, BarChart2, User } from "lucide-react";

export function EmployerTabBar() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: "/employer/dashboard", icon: Home, label: "Главная" },
    { path: "/employer/manage-shifts", icon: Briefcase, label: "Смены" },
    { path: "/employer/analytics", icon: BarChart2, label: "Аналитика" },
    { path: "/employer/profile", icon: User, label: "Профиль" },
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
            className={`flex flex-col items-center gap-0.5 min-w-0 transition-colors flex-1 ${
              isActive ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] leading-tight truncate max-w-[60px]">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
