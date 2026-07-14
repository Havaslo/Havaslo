import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, Briefcase, Building2, Flag, TrendingUp, AlertCircle, Menu, X, Star,
  BarChart2, CheckCircle, XCircle, Clock, MessageSquare
} from "lucide-react";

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
  problemShifts: [
    { company: "FastFood LLC", issue: "3 невыхода за неделю", severity: "high" },
    { company: "Delivery Co.", issue: "Низкая ставка — мало откликов", severity: "medium" },
  ],
};

const recentUsers = [
  { id: 1, name: "Максим Иванов", email: "maxim@example.com", type: "worker", joined: "2 часа назад", status: "active" },
  { id: 2, name: "Coffee Lab", email: "info@coffeelab.ru", type: "employer", joined: "5 часов назад", status: "pending" },
  { id: 3, name: "Анна Петрова", email: "anna@example.com", type: "worker", joined: "1 день назад", status: "active" },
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

export function AdminDashboard() {
  document.title = "GIGO - Admin Dashboard";

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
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
            <h2 className="text-2xl md:text-3xl mb-6">Аналитика платформы</h2>

            {/* KPIs */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-card rounded-2xl p-4 shadow-lg text-center">
                <div className="text-3xl text-primary mb-1">{analyticsData.closeRate}%</div>
                <div className="text-xs text-muted-foreground">Закрываемость смен</div>
              </div>
              <div className="bg-card rounded-2xl p-4 shadow-lg text-center">
                <div className="text-3xl text-primary mb-1">{analyticsData.avgApplicants}</div>
                <div className="text-xs text-muted-foreground">Откликов на смену</div>
              </div>
              <div className="bg-card rounded-2xl p-4 shadow-lg text-center">
                <div className="text-3xl text-primary mb-1">{analyticsData.activeShifts}</div>
                <div className="text-xs text-muted-foreground">Активных смен</div>
              </div>
            </div>

            {/* Avg rates */}
            <div className="bg-card rounded-3xl p-5 shadow-lg mb-5">
              <h3 className="text-lg mb-4">Средняя ставка по категориям</h3>
              <div className="space-y-3">
                {Object.entries(analyticsData.avgRate).map(([cat, rate]) => (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-1 text-sm">
                      <span>{cat}</span>
                      <span className="text-primary">{rate} ₽/час</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${(rate / 900) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Deficit & peaks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div className="bg-card rounded-3xl p-5 shadow-lg">
                <h3 className="text-base mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  Дефицит исполнителей
                </h3>
                <div className="space-y-2">
                  {analyticsData.deficitCategories.map((cat) => (
                    <div key={cat} className="flex items-center gap-2 px-3 py-2 bg-red-50 rounded-xl text-sm text-red-700">
                      <span>⚠</span>{cat}
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-card rounded-3xl p-5 shadow-lg">
                <h3 className="text-base mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Пиковая активность
                </h3>
                <div className="mb-3">
                  <div className="text-xs text-muted-foreground mb-2">Часы</div>
                  <div className="flex gap-2">
                    {analyticsData.peakHours.map((h) => (
                      <span key={h} className="px-3 py-1.5 bg-primary/10 text-primary rounded-xl text-sm">{h}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-2">Дни</div>
                  <div className="flex gap-2">
                    {analyticsData.peakDays.map((d) => (
                      <span key={d} className="px-3 py-1.5 bg-primary/10 text-primary rounded-xl text-sm">{d}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Problem points */}
            <div className="bg-card rounded-3xl p-5 shadow-lg">
              <h3 className="text-base mb-3 flex items-center gap-2">
                <Flag className="w-5 h-5 text-orange-500" />
                Проблемные точки
              </h3>
              <div className="space-y-3">
                {analyticsData.problemShifts.map((p, i) => (
                  <div key={i} className={`p-3 rounded-xl flex items-start gap-3 ${p.severity === "high" ? "bg-red-50" : "bg-yellow-50"}`}>
                    <span className={`text-sm ${p.severity === "high" ? "text-red-600" : "text-yellow-700"}`}>
                      {p.severity === "high" ? "🔴" : "🟡"}
                    </span>
                    <div>
                      <div className={`text-sm font-medium ${p.severity === "high" ? "text-red-700" : "text-yellow-700"}`}>{p.company}</div>
                      <div className="text-xs text-muted-foreground">{p.issue}</div>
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
            <h2 className="text-2xl md:text-3xl mb-6">Пользователи</h2>
            <div className="bg-card rounded-3xl p-4 shadow-lg">
              <input type="search" placeholder="Поиск..." className="w-full h-12 px-4 bg-muted rounded-xl focus:outline-none focus:ring-2 focus:ring-primary mb-4" />
              <div className="space-y-2">
                {[...recentUsers, ...recentUsers].map((user, i) => (
                  <div key={i} className="p-3 hover:bg-muted rounded-xl transition-all flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="font-medium text-sm">{user.name}</div>
                      <div className="text-xs text-muted-foreground">{user.email}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs ${user.type === "worker" ? "bg-primary/10 text-primary" : "bg-blue-100 text-blue-700"}`}>
                        {user.type === "worker" ? "Исполнитель" : "Работодатель"}
                      </span>
                      <button className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm">Открыть</button>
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
