import { useState } from "react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import {
  Users, Briefcase, Building2, Flag, TrendingUp, AlertCircle, Menu, X, Star,
  BarChart2, CheckCircle, XCircle, Clock, MessageSquare, CalendarDays
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

const stats = [
  { label: "Всего пользователей", value: "12,847", change: "+342", icon: Users, color: "from-[#FF6B00] to-[#FF8533]" },
  { label: "Активных смен", value: "1,234", change: "+89", icon: Briefcase, color: "from-[#22C55E] to-[#16A34A]" },
  { label: "Компаний", value: "487", change: "+23", icon: Building2, color: "from-[#0F172A] to-[#334155]" },
  { label: "Жалоб", value: "12", change: "-5", icon: Flag, color: "from-[#EF4444] to-[#DC2626]" },
];

const analyticsData = {
  closeRate: 78,
  avgApplicants: 6.4,
  activeShifts: 1234,
  avgRate: { Бариста: 470, Официант: 510, Повар: 720, Курьер: 420, Склад: 390 },
  deficitCategories: ["Повар", "Бармен", "Грузчик"],
  peakHours: ["09:00–10:00", "18:00–20:00"],
  peakDays: ["Пятница", "Суббота"],
  shiftCreationFrequency: [
    { day: "Пн", value: 18 },
    { day: "Вт", value: 24 },
    { day: "Ср", value: 20 },
    { day: "Чт", value: 27 },
    { day: "Пт", value: 34 },
    { day: "Сб", value: 22 },
    { day: "Вс", value: 16 },
  ],
  shiftLifetimeHours: [
    { day: "Пн", value: 14 },
    { day: "Вт", value: 12 },
    { day: "Ср", value: 15 },
    { day: "Чт", value: 11 },
    { day: "Пт", value: 9 },
    { day: "Сб", value: 13 },
    { day: "Вс", value: 16 },
  ],
  newUsersTrend: [
    { week: "Нед 1", employers: 18, workers: 62 },
    { week: "Нед 2", employers: 24, workers: 74 },
    { week: "Нед 3", employers: 21, workers: 69 },
    { week: "Нед 4", employers: 29, workers: 88 },
    { week: "Нед 5", employers: 27, workers: 93 },
    { week: "Нед 6", employers: 33, workers: 104 },
  ],
  riskSignals: [
    { title: "Задержки выплат", issue: "12 кейсов ждут проверки больше 24 часов", severity: "high" },
    { title: "Невыходы на смены", issue: "У 8 исполнителей повторные неявки за неделю", severity: "medium" },
    { title: "Жалобы на компании", issue: "3 работодателя получили сразу несколько новых обращений", severity: "high" },
    { title: "Негативные отзывы", issue: "За сутки зафиксирован всплеск оценок 1–2 звезды", severity: "medium" },
  ],
};

const recentUsers = [
  { id: 1, name: "Максим Иванов", email: "maxim@example.com", type: "worker", joined: "2 часа назад", status: "active" },
  { id: 2, name: "Coffee Lab", email: "info@coffeelab.ru", type: "employer", joined: "5 часов назад", status: "pending" },
  { id: 3, name: "Анна Петрова", email: "anna@example.com", type: "worker", joined: "1 день назад", status: "active" },
];

const userDirectory = [
  { id: 1, name: "Максим Иванов", email: "maxim@example.com", type: "worker", joined: "2 часа назад", status: "active", city: "Москва", metricLabel: "Подтверждено смен", metricValue: "24", completionRate: "96%", badge: "Высокий рейтинг" },
  { id: 2, name: "Coffee Lab", email: "info@coffeelab.ru", type: "employer", joined: "5 часов назад", status: "pending", city: "Санкт-Петербург", metricLabel: "Открытых смен", metricValue: "12", completionRate: "72%", badge: "На модерации" },
  { id: 3, name: "Анна Петрова", email: "anna@example.com", type: "worker", joined: "1 день назад", status: "active", city: "Казань", metricLabel: "Подтверждено смен", metricValue: "17", completionRate: "91%", badge: "Надёжный исполнитель" },
  { id: 4, name: "Burger Point", email: "hr@burgerpoint.ru", type: "employer", joined: "2 дня назад", status: "active", city: "Екатеринбург", metricLabel: "Открытых смен", metricValue: "8", completionRate: "84%", badge: "Быстро закрывает смены" },
  { id: 5, name: "Игорь Смирнов", email: "igor@example.com", type: "worker", joined: "3 дня назад", status: "pending", city: "Новосибирск", metricLabel: "Подтверждено смен", metricValue: "5", completionRate: "63%", badge: "Требует проверки" },
  { id: 6, name: "Green Bowl", email: "team@greenbowl.ru", type: "employer", joined: "4 дня назад", status: "active", city: "Москва", metricLabel: "Открытых смен", metricValue: "19", completionRate: "88%", badge: "Рост спроса" },
];

const usersOverviewStats = [
  { label: "Всего профилей", value: "12,847", hint: "+342 за неделю" },
  { label: "Активных сегодня", value: "8,216", hint: "64% базы" },
  { label: "Новая модерация", value: "38", hint: "12 работодателей" },
];

const recentComplaints = [
  { id: 1, from: "Максим И.", against: "Coffee Lab", reason: "Задержка оплаты", type: "payment_delay", status: "pending", date: "1 час назад" },
  { id: 2, from: "Burger King", against: "Дмитрий М.", reason: "Не вышел на смену", type: "no_show", status: "reviewing", date: "3 часа назад" },
  { id: 3, from: "Анна К.", against: "FastFood LLC", reason: "Пришёл в ненадлежащем состоянии", type: "condition", status: "pending", date: "5 часов назад" },
  { id: 4, from: "Starbucks", against: "Игорь П.", reason: "Опоздание", type: "late", status: "closed", date: "1 день назад" },
];

const reviews = [
  { id: 1, from: "Максим И.", about: "Coffee Lab", text: "Всё чётко, менеджер вежлив", rating: 5, status: "approved", date: "2 часа назад" },
  { id: 2, from: "Дмитрий М.", about: "Burger King", text: "Послали на *** несколько раз", rating: 1, status: "flagged", flag: "Мат", date: "4 часа назад" },
  { id: 3, from: "Елена С.", about: "Яндекс Лавка", text: "Отличные условия, рекомендую!", rating: 5, status: "approved", date: "6 часов назад" },
  { id: 4, from: "Неизв.", about: "Starbucks", text: "Лучшая компания, 10/10, всегда плачу", rating: 5, status: "suspicious", flag: "Возможно фейк", date: "1 день назад" },
];

const companies = [
  { id: 1, name: "Coffee Lab", inn: "7701234567", shifts: 247, rating: 4.8, status: "active", joined: "Январь 2025" },
  { id: 2, name: "Burger King", inn: "7701234568", shifts: 189, rating: 4.7, status: "active", joined: "Февраль 2025" },
  { id: 3, name: "Starbucks", inn: "7701234569", shifts: 342, rating: 4.9, status: "active", joined: "Декабрь 2024" },
  { id: 4, name: "Wildberries", inn: "7701234570", shifts: 156, rating: 4.5, status: "pending", joined: "Сегодня" },
];

const shifts = [
  { id: 1, title: "Бариста", company: "Coffee Lab", date: "Сегодня", time: "10:00-18:00", rate: 500, status: "active", applicants: 5 },
  { id: 2, title: "Официант", company: "Burger King", date: "Завтра", time: "12:00-22:00", rate: 600, status: "active", applicants: 8 },
  { id: 3, title: "Курьер", company: "Яндекс", date: "3 июня", time: "09:00-18:00", rate: 450, status: "scheduled", applicants: 12 },
  { id: 4, title: "Повар", company: "Додо Пицца", date: "1 июня", time: "14:00-23:00", rate: 800, status: "completed", workers: 2 },
];

const violationTypes: Record<string, { label: string; color: string }> = {
  no_show: { label: "Невыход", color: "bg-red-100 text-red-700" },
  late: { label: "Опоздание", color: "bg-yellow-100 text-yellow-700" },
  condition: { label: "Ненадлежащее состояние", color: "bg-orange-100 text-orange-700" },
  payment_delay: { label: "Задержка оплаты", color: "bg-blue-100 text-blue-700" },
};

type Tab = "overview" | "users" | "companies" | "shifts" | "complaints" | "analytics" | "reviews";
type AnalyticsRange = "day" | "week" | "month" | "custom";

export function AdminDashboard() {
  document.title = "GIGO - Admin Dashboard";

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState<AnalyticsRange>("week");
  const [customRange, setCustomRange] = useState<{ from?: Date; to?: Date }>({
    from: new Date(2025, 4, 1),
    to: new Date(2025, 4, 31),
  });
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date(2025, 4, 1));
  const navigate = useNavigate();

  const navItems: { id: Tab; label: string; icon: typeof TrendingUp; badge?: string }[] = [
    { id: "overview", label: "Обзор", icon: TrendingUp },
    { id: "analytics", label: "Аналитика", icon: BarChart2 },
    { id: "users", label: "Пользователи", icon: Users },
    { id: "companies", label: "Компании", icon: Building2 },
    { id: "shifts", label: "Смены", icon: Briefcase },
    { id: "complaints", label: "Жалобы", icon: Flag, badge: "12" },
    { id: "reviews", label: "Отзывы", icon: MessageSquare, badge: "2" },
  ];

  const NavContent = () => (
    <>
      <div className="mb-8">
        <h1 className="text-2xl mb-2">GIGO Admin</h1>
        <p className="text-white/60 text-sm">Панель управления</p>
      </div>
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setMenuOpen(false); }}
              className={`w-full p-3 rounded-xl text-left transition-all flex items-center justify-between ${activeTab === item.id ? "bg-card/20" : "hover:bg-card/10"}`}
            >
              <span>
                <Icon className="w-5 h-5 inline mr-2" />
                {item.label}
              </span>
              {item.badge && (
                <span className="px-2 py-0.5 bg-destructive rounded-full text-xs">{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>
      <button onClick={() => navigate("/")} className="p-3 bg-card/10 rounded-xl hover:bg-card/20 transition-all">Выйти</button>
    </>
  );

  const rangeOptions: { id: AnalyticsRange; label: string }[] = [
    { id: "day", label: "День" },
    { id: "week", label: "Неделя" },
    { id: "month", label: "Месяц" },
    { id: "custom", label: "Свой промежуток" },
  ];

  const getRangeLabel = () => {
    if (analyticsRange === "day") {
      return format(new Date(2025, 4, 31), "d MMMM yyyy", { locale: ru });
    }

    if (analyticsRange === "week") {
      return "26 мая — 1 июня 2025";
    }

    if (analyticsRange === "month") {
      return format(selectedMonth, "LLLL yyyy", { locale: ru });
    }

    if (customRange.from && customRange.to) {
      return `${format(customRange.from, "d MMM", { locale: ru })} — ${format(customRange.to, "d MMM yyyy", { locale: ru })}`;
    }

    return "Выберите период";
  };

  return (
    <div className="h-screen flex flex-col md:flex-row bg-background">
      {/* Mobile Header */}
      <div className="md:hidden bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl">GIGO Admin</h1>
          <p className="text-white/60 text-xs">Панель управления</p>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="w-10 h-10 bg-card/20 rounded-xl flex items-center justify-center">
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMenuOpen(false)}>
          <div className="w-64 h-full bg-gradient-to-b from-[#0F172A] to-[#1E293B] text-white p-6 flex flex-col" onClick={(e) => e.stopPropagation()}>
            <NavContent />
          </div>
        </div>
      )}

      <div className="hidden md:flex md:w-64 bg-gradient-to-b from-[#0F172A] to-[#1E293B] text-white p-6 flex-col">
        <NavContent />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Overview */}
        {activeTab === "overview" && (
          <div className="p-4 md:p-8">
            <h2 className="text-2xl md:text-3xl mb-6">Обзор платформы</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={i} className={`bg-gradient-to-br ${stat.color} rounded-2xl p-4 text-white shadow-lg`}>
                    <div className="flex items-center justify-between mb-3">
                      <Icon className="w-6 h-6" />
                      <span className="text-xs bg-card/20 px-2 py-0.5 rounded-full">{stat.change}</span>
                    </div>
                    <div className="text-2xl mb-1">{stat.value}</div>
                    <div className="text-xs text-white/80">{stat.label}</div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-card rounded-3xl p-4 shadow-lg">
                <h3 className="text-lg mb-4">Новые пользователи</h3>
                <div className="space-y-3">
                  {recentUsers.map((user) => (
                    <div key={user.id} className="p-3 bg-muted rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{user.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${user.status === "active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                          {user.status === "active" ? "Активен" : "На модерации"}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">{user.email}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {user.type === "worker" ? "Исполнитель" : "Работодатель"} · {user.joined}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-card rounded-3xl p-4 shadow-lg">
                <h3 className="text-lg mb-4">Последние жалобы</h3>
                <div className="space-y-3">
                  {recentComplaints.slice(0, 3).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveTab("complaints")}
                      className="w-full p-3 bg-muted rounded-xl text-left hover:bg-muted/80 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <div>
                          <div className="text-sm font-medium">{c.reason}</div>
                          <div className="text-xs text-muted-foreground">От: {c.from} · На: {c.against}</div>
                        </div>
                        <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                      </div>
                      <div className="flex justify-between mt-2">
                        <span className="text-xs text-muted-foreground">{c.date}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${c.status === "pending" ? "bg-yellow-100 text-yellow-700" : c.status === "closed" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                          {c.status === "pending" ? "Ожидает" : c.status === "closed" ? "Закрыта" : "На рассмотрении"}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analytics */}
        {activeTab === "analytics" && (
          <div className="p-4 md:p-8">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white p-5 md:p-7 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.18),transparent_24%)]" />
              <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs mb-3">
                    <TrendingUp className="w-4 h-4" />
                    Живая сводка платформы
                  </div>
                  <h2 className="text-2xl md:text-4xl mb-2">Аналитика платформы</h2>
                  <p className="text-sm md:text-base text-white/70 max-w-2xl">
                    Ключевые показатели, проблемные зоны и периоды наибольшей нагрузки в одном экране.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{analyticsData.closeRate}%</div>
                    <div className="text-xs text-white/70">Закрытие смен</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{analyticsData.avgApplicants}</div>
                    <div className="text-xs text-white/70">Откликов</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{analyticsData.activeShifts}</div>
                    <div className="text-xs text-white/70">Активных смен</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-5">
              <div className="lg:col-span-8 bg-card rounded-[28px] p-5 shadow-lg border border-border/60">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-lg">Средняя ставка по категориям</h3>
                    <p className="text-sm text-muted-foreground">Сравнение направлений по уровню почасовой оплаты</p>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs">до 900 ₽/час</div>
                </div>
                <div className="space-y-4">
                  {Object.entries(analyticsData.avgRate).map(([cat, rate], index) => (
                    <div key={cat} className="rounded-2xl bg-muted/50 p-4 border border-border/40">
                      <div className="flex items-center justify-between mb-2 gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-sm">
                            {index + 1}
                          </div>
                          <span className="text-sm md:text-base">{cat}</span>
                        </div>
                        <span className="text-sm md:text-base text-primary font-medium">{rate} ₽/час</span>
                      </div>
                      <div className="w-full h-3 bg-background rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#FF6B00] via-[#FF8533] to-[#FDBA74]"
                          style={{ width: `${(rate / 900) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <div className="bg-card rounded-[28px] p-5 shadow-lg border border-border/60">
                  <h3 className="text-base mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    Дефицит исполнителей
                  </h3>
                  <div className="space-y-3">
                    {analyticsData.deficitCategories.map((cat) => (
                      <div key={cat} className="rounded-2xl border border-red-100 bg-gradient-to-r from-red-50 to-orange-50 px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-sm text-red-700">
                            <span className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center">⚠</span>
                            <span>{cat}</span>
                          </div>
                          <span className="text-xs text-red-600">Нужно усиление</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card rounded-[28px] p-5 shadow-lg border border-border/60">
                  <h3 className="text-base mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Пиковая активность
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs text-muted-foreground mb-2">Часы</div>
                      <div className="flex flex-wrap gap-2">
                        {analyticsData.peakHours.map((h) => (
                          <span key={h} className="px-3 py-2 bg-primary/10 text-primary rounded-xl text-sm border border-primary/10">{h}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-2">Дни</div>
                      <div className="flex flex-wrap gap-2">
                        {analyticsData.peakDays.map((d) => (
                          <span key={d} className="px-3 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm border border-emerald-100">{d}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 mb-5">
              <div className="bg-card rounded-[28px] p-5 shadow-lg border border-border/60">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <h3 className="text-base">Период аналитики</h3>
                    <p className="text-sm text-muted-foreground">Один переключатель для всех графиков ниже</p>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <div className="inline-flex flex-wrap gap-2 rounded-2xl bg-muted/60 p-1.5">
                      {rangeOptions.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setAnalyticsRange(option.id)}
                          className={`px-4 py-2 rounded-xl text-sm transition-colors ${
                            analyticsRange === option.id
                              ? "bg-primary text-primary-foreground shadow-sm"
                              : "text-muted-foreground hover:bg-background"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>

                    {(analyticsRange === "day" || analyticsRange === "week" || analyticsRange === "custom") && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="h-11 min-w-[250px] px-4 rounded-2xl border border-border bg-background flex items-center justify-between text-sm shadow-sm hover:bg-muted/50 transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <CalendarDays className="w-4 h-4 text-primary" />
                              {getRangeLabel()}
                            </span>
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 rounded-2xl" align="end">
                          <Calendar
                            mode={analyticsRange === "custom" ? "range" : "single"}
                            selected={analyticsRange === "custom" ? customRange : customRange.from}
                            onSelect={(value) => {
                              if (analyticsRange === "custom") {
                                setCustomRange((value as { from?: Date; to?: Date }) ?? {});
                              } else if (value instanceof Date) {
                                setCustomRange({ from: value, to: value });
                              }
                            }}
                            numberOfMonths={analyticsRange === "custom" ? 2 : 1}
                            defaultMonth={customRange.from}
                          />
                        </PopoverContent>
                      </Popover>
                    )}

                    {analyticsRange === "month" && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="h-11 min-w-[220px] px-4 rounded-2xl border border-border bg-background flex items-center justify-between text-sm shadow-sm hover:bg-muted/50 transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <CalendarDays className="w-4 h-4 text-primary" />
                              {getRangeLabel()}
                            </span>
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 rounded-2xl" align="end">
                          <div className="grid grid-cols-2 gap-2">
                            {Array.from({ length: 12 }).map((_, index) => {
                              const monthDate = new Date(2025, index, 1);
                              const isActive = selectedMonth.getMonth() === index;

                              return (
                                <button
                                  key={index}
                                  type="button"
                                  onClick={() => setSelectedMonth(monthDate)}
                                  className={`px-3 py-2 rounded-xl text-sm text-left transition-colors ${
                                    isActive
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted/50 hover:bg-muted text-foreground"
                                  }`}
                                >
                                  {format(monthDate, "LLLL", { locale: ru })}
                                </button>
                              );
                            })}
                          </div>
                        </PopoverContent>
                      </Popover>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-[28px] p-5 shadow-lg border border-border/60">
                <div className="flex items-center justify-between mb-5 gap-3">
                  <div>
                    <h3 className="text-base">Частота создания смен</h3>
                    <p className="text-sm text-muted-foreground">Сколько новых смен публикуют по дням недели</p>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100 text-xs">
                    {getRangeLabel()}
                  </div>
                </div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="text-sm text-muted-foreground">Выбранный период применяется ко всем графикам</div>
                  <div className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100 text-xs">пик в пятницу</div>
                </div>
                <div className="h-72 rounded-[24px] bg-gradient-to-br from-orange-50/80 via-background to-amber-50/60 border border-orange-100/70 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsData.shiftCreationFrequency} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="shiftCreationGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#FF6B00" stopOpacity={0.4} />
                          <stop offset="100%" stopColor="#FF6B00" stopOpacity={0.04} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#FED7AA" strokeDasharray="4 4" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#78716C", fontSize: 12 }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fill: "#78716C", fontSize: 12 }} />
                      <Tooltip
                        cursor={{ stroke: "#FF6B00", strokeDasharray: "3 3" }}
                        contentStyle={{ borderRadius: 16, border: "1px solid #FED7AA", boxShadow: "0 12px 30px rgba(15,23,42,0.08)" }}
                      />
                      <Area type="monotone" dataKey="value" stroke="#FF6B00" strokeWidth={3} fill="url(#shiftCreationGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-card rounded-[28px] p-5 shadow-lg border border-border/60">
                <div className="flex items-center justify-between mb-5 gap-3">
                  <div>
                    <h3 className="text-base">Среднее время жизни карточки смены</h3>
                    <p className="text-sm text-muted-foreground">Сколько часов в среднем смена остаётся активной</p>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-xs">{getRangeLabel()}</div>
                </div>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="text-sm text-muted-foreground">Вертикальная гистограмма по выбранному периоду</div>
                  <div className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-xs">среднее 12.9 ч</div>
                </div>
                <div className="h-72 rounded-[24px] bg-gradient-to-br from-sky-50/80 via-background to-cyan-50/70 border border-sky-100/70 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData.shiftLifetimeHours} margin={{ top: 10, right: 16, left: 0, bottom: 0 }} barCategoryGap={28}>
                      <CartesianGrid vertical={false} stroke="#BFDBFE" strokeDasharray="4 4" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
                      <Tooltip contentStyle={{ borderRadius: 16, border: "1px solid #BAE6FD", boxShadow: "0 12px 30px rgba(15,23,42,0.08)" }} />
                      <Bar dataKey="value" radius={[14, 14, 4, 4]}>
                        {analyticsData.shiftLifetimeHours.map((item, index) => (
                          <Cell key={`${item.day}-${index}`} fill={index % 2 === 0 ? "#38BDF8" : "#0EA5E9"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-card rounded-[28px] p-5 shadow-lg border border-border/60">
                <div className="flex items-center justify-between mb-5 gap-3">
                  <div>
                    <h3 className="text-base">Новые работодатели и работники</h3>
                    <p className="text-sm text-muted-foreground">Две кривые роста по неделям</p>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs">{getRangeLabel()}</div>
                </div>
                <div className="mb-4 flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-sm text-muted-foreground">Сравнение роста новых работодателей и работников</div>
                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-[#FF6B00]" />
                      <span className="text-muted-foreground">Работодатели</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-[#22C55E]" />
                      <span className="text-muted-foreground">Работники</span>
                    </div>
                  </div>
                </div>
                <div className="h-80 rounded-[24px] bg-gradient-to-br from-emerald-50/80 via-background to-orange-50/70 border border-border/50 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analyticsData.newUsersTrend} margin={{ top: 12, right: 20, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#D1FAE5" />
                      <XAxis dataKey="week" tickLine={false} axisLine={false} tick={{ fill: "#6B7280", fontSize: 12 }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fill: "#6B7280", fontSize: 12 }} />
                      <Tooltip contentStyle={{ borderRadius: 16, border: "1px solid #D1FAE5", boxShadow: "0 12px 30px rgba(15,23,42,0.08)" }} />
                      <Legend verticalAlign="top" height={36} iconType="circle" />
                      <Line type="monotone" dataKey="employers" name="Работодатели" stroke="#FF6B00" strokeWidth={3} dot={{ r: 4, fill: "#FF6B00" }} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="workers" name="Работники" stroke="#22C55E" strokeWidth={3} dot={{ r: 4, fill: "#22C55E" }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-[28px] p-5 shadow-lg border border-border/60">
              <div className="flex items-center justify-between mb-4 gap-3">
                <div>
                  <h3 className="text-base flex items-center gap-2">
                    <Flag className="w-5 h-5 text-orange-500" />
                    Зоны внимания
                  </h3>
                  <p className="text-sm text-muted-foreground">Операционные риски, которые действительно важны для контроля платформы</p>
                </div>
                <div className="text-xs px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100">
                  {analyticsData.riskSignals.length} активных сигнала
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analyticsData.riskSignals.map((p, i) => (
                  <div
                    key={i}
                    className={`rounded-3xl p-4 border ${p.severity === "high" ? "bg-gradient-to-br from-red-50 to-white border-red-100" : "bg-gradient-to-br from-yellow-50 to-white border-yellow-100"}`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <div className={`text-sm font-medium ${p.severity === "high" ? "text-red-700" : "text-yellow-700"}`}>{p.title}</div>
                        <div className="text-xs text-muted-foreground mt-1">Требует внимания со стороны админки</div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs ${p.severity === "high" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {p.severity === "high" ? "Высокий риск" : "Средний риск"}
                      </span>
                    </div>
                    <div
                      className={`flex items-start gap-3 rounded-2xl p-3 border ${
                        p.severity === "high"
                          ? "bg-red-100/80 border-red-200/70"
                          : "bg-amber-100/80 border-amber-200/70"
                      }`}
                    >
                      <span className={`text-sm mt-0.5 ${p.severity === "high" ? "text-red-600" : "text-amber-600"}`}>
                        {p.severity === "high" ? "🔴" : "🟡"}
                      </span>
                      <div className={`text-sm ${p.severity === "high" ? "text-red-900" : "text-amber-900"}`}>{p.issue}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users */}
        {activeTab === "users" && (
          <div className="p-4 md:p-8">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white p-5 md:p-7 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(56,189,248,0.18),transparent_24%)]" />
              <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs mb-3">
                    <Users className="w-4 h-4" />
                    Живая база пользователей
                  </div>
                  <h2 className="text-2xl md:text-4xl mb-2">Пользователи платформы</h2>
                  <p className="text-sm md:text-base text-white/70 max-w-2xl">
                    В одном экране видно, кто активен, кто ждёт модерацию и где сейчас растёт спрос на исполнителей и работодателей.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                  {usersOverviewStats.map((stat) => (
                    <div key={stat.label} className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                      <div className="text-2xl">{stat.value}</div>
                      <div className="text-xs text-white/70">{stat.label}</div>
                      <div className="text-[11px] text-white/55 mt-1">{stat.hint}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-card rounded-[28px] p-4 md:p-5 shadow-lg border border-border/60">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-lg">Каталог пользователей</h3>
                  <p className="text-sm text-muted-foreground">Быстрый обзор по исполнителям и работодателям с ключевыми метриками</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100">Приоритет: 38 на модерации</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Активность выше на 14%</span>
                </div>
              </div>

              <div className="rounded-[24px] bg-gradient-to-r from-muted/60 to-background border border-border/50 p-3 md:p-4 mb-4">
                <input type="search" placeholder="Поиск по имени, email или компании..." className="w-full h-12 px-4 bg-background rounded-2xl border border-border/60 focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>

              <div className="space-y-3">
                {userDirectory.map((user) => (
                  <div key={user.id} className="rounded-[24px] border border-border/60 bg-gradient-to-r from-background via-background to-muted/40 p-4 md:p-5 hover:shadow-md transition-all">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <div className="font-medium text-base">{user.name}</div>
                          <span className={`px-3 py-1 rounded-full text-xs ${user.type === "worker" ? "bg-primary/10 text-primary" : "bg-blue-100 text-blue-700"}`}>
                            {user.type === "worker" ? "Исполнитель" : "Работодатель"}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs ${user.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                            {user.status === "active" ? "Активен" : "На проверке"}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 text-sm text-muted-foreground">
                          <div>
                            <div className="text-[11px] uppercase tracking-wide text-muted-foreground/80">Контакт</div>
                            <div className="text-foreground text-sm mt-1">{user.email}</div>
                          </div>
                          <div>
                            <div className="text-[11px] uppercase tracking-wide text-muted-foreground/80">Город</div>
                            <div className="text-foreground text-sm mt-1">{user.city}</div>
                          </div>
                          <div>
                            <div className="text-[11px] uppercase tracking-wide text-muted-foreground/80">{user.metricLabel}</div>
                            <div className="text-foreground text-sm mt-1">{user.metricValue}</div>
                          </div>
                          <div>
                            <div className="text-[11px] uppercase tracking-wide text-muted-foreground/80">Эффективность</div>
                            <div className="text-foreground text-sm mt-1">{user.completionRate}</div>
                          </div>
                        </div>
                      </div>

                      <div className="lg:w-[240px] space-y-3">
                        <div className="rounded-2xl bg-muted/60 border border-border/50 px-4 py-3">
                          <div className="text-[11px] uppercase tracking-wide text-muted-foreground/80 mb-1">Сигнал</div>
                          <div className="text-sm">{user.badge}</div>
                          <div className="text-xs text-muted-foreground mt-1">Присоединился {user.joined}</div>
                        </div>
                        <button className="w-full px-4 py-3 bg-primary text-primary-foreground rounded-2xl text-sm shadow-sm hover:opacity-90 transition-opacity">Открыть профиль</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Companies */}
        {activeTab === "companies" && (
          <div className="p-4 md:p-8">
            <h2 className="text-2xl md:text-3xl mb-6">Компании</h2>
            <div className="bg-card rounded-3xl p-4 shadow-lg">
              <input type="search" placeholder="Поиск компаний..." className="w-full h-12 px-4 bg-muted rounded-xl focus:outline-none focus:ring-2 focus:ring-primary mb-4" />
              <div className="space-y-3">
                {companies.map((company) => (
                  <div key={company.id} className="p-4 hover:bg-muted rounded-2xl transition-all">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-medium">{company.name}</h4>
                          <span className={`px-3 py-1 rounded-full text-xs ${company.status === "active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                            {company.status === "active" ? "Активна" : "На модерации"}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-muted-foreground">
                          <div>ИНН: {company.inn}</div>
                          <div>Смен: {company.shifts}</div>
                          <div className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />{company.rating}</div>
                          <div>С {company.joined}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm">Открыть</button>
                        <button className="px-4 py-2 bg-muted rounded-xl text-sm">Статистика</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Shifts */}
        {activeTab === "shifts" && (
          <div className="p-4 md:p-8">
            <h2 className="text-2xl md:text-3xl mb-6">Смены</h2>
            <div className="bg-card rounded-3xl p-4 shadow-lg">
              <input type="search" placeholder="Поиск смен..." className="w-full h-12 px-4 bg-muted rounded-xl focus:outline-none focus:ring-2 focus:ring-primary mb-4" />
              <div className="space-y-3">
                {shifts.map((shift) => (
                  <div key={shift.id} className="p-4 hover:bg-muted rounded-2xl transition-all">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-medium">{shift.title}</h4>
                          <span className={`px-3 py-1 rounded-full text-xs ${
                            shift.status === "active" ? "bg-green-100 text-green-700" :
                            shift.status === "scheduled" ? "bg-blue-100 text-blue-700" :
                            "bg-muted text-muted-foreground"
                          }`}>
                            {shift.status === "active" ? "Активна" : shift.status === "scheduled" ? "Запланирована" : "Завершена"}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-muted-foreground">
                          <div>{shift.company}</div>
                          <div>{shift.date}, {shift.time}</div>
                          <div>{shift.rate} ₽/час</div>
                          <div>{"applicants" in shift ? `Откликов: ${shift.applicants}` : `Работало: ${shift.workers}`}</div>
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm">Открыть</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Complaints */}
        {activeTab === "complaints" && (
          <div className="p-4 md:p-8">
            <h2 className="text-2xl md:text-3xl mb-6">Жалобы и нарушения</h2>
            <div className="bg-card rounded-3xl p-4 shadow-lg space-y-4">
              {recentComplaints.map((c) => {
                const vtype = violationTypes[c.type];
                return (
                  <div key={c.id} className="p-4 border-2 border-border rounded-2xl hover:border-primary transition-all">
                    <div className="flex flex-col md:flex-row md:items-start justify-between mb-4 gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{c.reason}</h4>
                          {vtype && (
                            <span className={`px-2 py-0.5 rounded-full text-xs ${vtype.color}`}>{vtype.label}</span>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground space-y-0.5">
                          <div>От: <span className="text-foreground">{c.from}</span></div>
                          <div>На: <span className="text-foreground">{c.against}</span></div>
                          <div className="text-xs">{c.date}</div>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs self-start ${
                        c.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                        c.status === "closed" ? "bg-green-100 text-green-700" :
                        "bg-blue-100 text-blue-700"
                      }`}>
                        {c.status === "pending" ? "Ожидает" : c.status === "closed" ? "Закрыта" : "На рассмотрении"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-3 p-2 bg-muted rounded-xl text-sm text-muted-foreground">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>После подтверждения нарушения — рейтинг снизится, возможно ограничение аккаунта</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        Подтвердить нарушение
                      </button>
                      <button className="px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm flex items-center gap-1">
                        <XCircle className="w-4 h-4" />
                        Отклонить
                      </button>
                      <button className="px-4 py-2 bg-muted rounded-xl text-sm">Подробнее</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Reviews moderation */}
        {activeTab === "reviews" && (
          <div className="p-4 md:p-8">
            <h2 className="text-2xl md:text-3xl mb-6">Модерация отзывов</h2>
            <div className="bg-card rounded-3xl p-4 shadow-lg space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className={`p-4 border-2 rounded-2xl transition-all ${
                  r.status === "flagged" ? "border-red-300 bg-red-50/30" :
                  r.status === "suspicious" ? "border-yellow-300 bg-yellow-50/30" :
                  "border-border"
                }`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{r.from}</span>
                        <span className="text-muted-foreground text-sm">→</span>
                        <span className="text-sm">{r.about}</span>
                      </div>
                      <div className="flex items-center gap-0.5 mb-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? "text-yellow-500 fill-yellow-500" : "text-border"}`} />
                        ))}
                      </div>
                      <p className="text-sm">{r.text}</p>
                      <div className="text-xs text-muted-foreground mt-1">{r.date}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${
                        r.status === "flagged" ? "bg-red-100 text-red-700" :
                        r.status === "suspicious" ? "bg-yellow-100 text-yellow-700" :
                        "bg-green-100 text-green-700"
                      }`}>
                        {r.status === "flagged" ? "🚫 " + r.flag :
                         r.status === "suspicious" ? "⚠ " + r.flag :
                         "✓ Одобрен"}
                      </span>
                    </div>
                  </div>
                  {(r.status === "flagged" || r.status === "suspicious") && (
                    <div className="flex gap-2">
                      <button className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm">Одобрить</button>
                      <button className="px-4 py-2 bg-red-500 text-white rounded-xl text-sm">Удалить</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
