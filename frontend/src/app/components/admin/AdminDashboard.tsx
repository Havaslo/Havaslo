import { useMemo, useState } from "react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import {
  Users, Briefcase, Building2, Flag, TrendingUp, AlertCircle, Menu, X, Star,
  BarChart2, CheckCircle, XCircle, Clock, MessageSquare, CalendarDays, ExternalLink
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";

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
  { id: 1, name: "Максим Иванов", phone: "+7 (999) 123-45-67", registeredAt: "14.05.2025", completedShifts: 24, medbook: true, selfEmployed: true },
  { id: 2, name: "Анна Петрова", phone: "+7 (921) 456-78-90", registeredAt: "09.05.2025", completedShifts: 17, medbook: true, selfEmployed: false },
  { id: 3, name: "Игорь Смирнов", phone: "+7 (903) 222-11-00", registeredAt: "02.05.2025", completedShifts: 5, medbook: false, selfEmployed: true },
  { id: 4, name: "Елена Соколова", phone: "+7 (905) 888-44-33", registeredAt: "27.04.2025", completedShifts: 31, medbook: true, selfEmployed: true },
  { id: 5, name: "Дмитрий Орлов", phone: "+7 (916) 555-66-77", registeredAt: "22.04.2025", completedShifts: 2, medbook: false, selfEmployed: false },
  { id: 6, name: "София Кузнецова", phone: "+7 (985) 111-22-33", registeredAt: "18.04.2025", completedShifts: 28, medbook: true, selfEmployed: true },
];

const workerFilters = ["Все", "С медкнижкой", "Самозанятые", "Без документов"];

const usersOverviewStats = [
  { label: "Всего профилей", value: "12,847", hint: "+342 за неделю" },
  { label: "Активных сегодня", value: "8,216", hint: "64% базы" },
  { label: "Новая модерация", value: "38", hint: "12 работодателей" },
];

const recentComplaints = [
  {
    id: 1,
    from: "Максим И.",
    against: "Coffee Lab",
    reason: "Задержка оплаты",
    type: "payment_delay",
    status: "pending",
    date: "1 час назад",
    comment: "Оплата за смену должна была прийти вчера вечером, но деньги до сих пор не поступили. Поддержка работодателя не отвечает.",
    photos: [
      "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80",
    ],
  },
  {
    id: 2,
    from: "Burger King",
    against: "Дмитрий М.",
    reason: "Не вышел на смену",
    type: "no_show",
    status: "reviewing",
    date: "3 часа назад",
    comment: "Исполнитель подтвердил выход, но не пришел на точку и не предупредил менеджера заранее.",
    photos: [
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=600&q=80",
    ],
  },
  {
    id: 3,
    from: "Анна К.",
    against: "FastFood LLC",
    reason: "Пришёл в ненадлежащем состоянии",
    type: "condition",
    status: "pending",
    date: "5 часов назад",
    comment: "На смене сотрудник выглядел неопрятно и не соответствовал требованиям по внешнему виду, указанным в карточке смены.",
    photos: [
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
    ],
  },
  {
    id: 4,
    from: "Starbucks",
    against: "Игорь П.",
    reason: "Опоздание",
    type: "late",
    status: "closed",
    date: "1 день назад",
    comment: "Исполнитель пришел на точку с опозданием примерно на 25 минут, из-за чего открытие смены задержалось.",
    photos: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
    ],
  },
];

const reviews = [
  { id: 1, from: "Максим И.", about: "Coffee Lab", text: "Всё чётко, менеджер вежлив", rating: 5, status: "approved", date: "2 часа назад" },
  { id: 2, from: "Дмитрий М.", about: "Burger King", text: "Послали на *** несколько раз", rating: 1, status: "flagged", flag: "Мат", date: "4 часа назад" },
  { id: 3, from: "Елена С.", about: "Яндекс Лавка", text: "Отличные условия, рекомендую!", rating: 5, status: "approved", date: "6 часов назад" },
  { id: 4, from: "Неизв.", about: "Starbucks", text: "Лучшая компания, 10/10, всегда плачу", rating: 5, status: "suspicious", flag: "Возможно фейк", date: "1 день назад" },
];

const employersDirectory = [
  { id: 1, name: "Coffee Lab", inn: "7701234567", phone: "+7 (495) 120-44-18", registeredAt: "14.01.2025", locationsCount: 8, employeesCount: 126 },
  { id: 2, name: "Burger King", inn: "7701234568", phone: "+7 (495) 221-65-09", registeredAt: "03.02.2025", locationsCount: 14, employeesCount: 214 },
  { id: 3, name: "Starbucks", inn: "7701234569", phone: "+7 (495) 310-77-42", registeredAt: "22.12.2024", locationsCount: 11, employeesCount: 173 },
  { id: 4, name: "Wildberries", inn: "7701234570", phone: "+7 (495) 410-09-55", registeredAt: "31.05.2025", locationsCount: 5, employeesCount: 89 },
];

const shifts = [
  { id: 1, title: "Бариста", company: "Coffee Lab", date: "Сегодня", time: "10:00-18:00", rate: 500, status: "active", applicants: 5 },
  { id: 2, title: "Официант", company: "Burger King", date: "Завтра", time: "12:00-22:00", rate: 600, status: "active", applicants: 8 },
  { id: 3, title: "Курьер", company: "Яндекс", date: "3 июня", time: "09:00-18:00", rate: 450, status: "scheduled", applicants: 12 },
  { id: 4, title: "Повар", company: "Додо Пицца", date: "1 июня", time: "14:00-23:00", rate: 800, status: "completed", workers: 2 },
];

const shiftFilters = ["Все", "Активные", "Запланированные", "Завершенные"];

const adminShiftRouteMap: Record<number, { employerId: number; shiftId: number }> = {
  1: { employerId: 1, shiftId: 101 },
  2: { employerId: 2, shiftId: 201 },
  3: { employerId: 3, shiftId: 301 },
  4: { employerId: 4, shiftId: 401 },
};

const violationTypes: Record<string, { label: string; color: string }> = {
  no_show: { label: "Невыход", color: "bg-red-100 text-red-700" },
  late: { label: "Опоздание", color: "bg-yellow-100 text-yellow-700" },
  condition: { label: "Ненадлежащее состояние", color: "bg-orange-100 text-orange-700" },
  payment_delay: { label: "Задержка оплаты", color: "bg-blue-100 text-blue-700" },
};

const initialLibraryProfessions = [
  { id: 1, name: "Бариста", status: "active" },
  { id: 2, name: "Официант", status: "active" },
  { id: 3, name: "Повар", status: "active" },
  { id: 4, name: "Курьер", status: "active" },
  { id: 5, name: "Кассир", status: "draft" },
];

const initialLibraryComplaintTypes = [
  { id: 1, name: "Задержка оплаты", audience: "Работник → работодатель", status: "active" },
  { id: 2, name: "Невыход на смену", audience: "Работодатель → работник", status: "active" },
  { id: 3, name: "Опоздание", audience: "Работодатель → работник", status: "active" },
  { id: 4, name: "Ненадлежащее состояние", audience: "Работодатель → работник", status: "active" },
  { id: 5, name: "Другое", audience: "Обе стороны", status: "draft" },
];

const initialLibraryAchievements = [
  {
    id: 1,
    title: "Первая смена",
    description: "Выдается после успешного завершения первой смены.",
    illustration: "/achievements/first-shift.svg",
    trigger: "1 завершенная смена",
    status: "active",
  },
  {
    id: 2,
    title: "Надежный исполнитель",
    description: "Открывается после 10 завершенных смен без нарушений.",
    illustration: "/achievements/reliable-worker.svg",
    trigger: "10 смен без жалоб",
    status: "active",
  },
  {
    id: 3,
    title: "Пятизвездочный рейтинг",
    description: "Для работников, которые получили серию отличных отзывов.",
    illustration: "/achievements/five-stars.svg",
    trigger: "5 отзывов на 5 звезд",
    status: "draft",
  },
];

type Tab = "overview" | "users" | "companies" | "shifts" | "complaints" | "analytics" | "reviews" | "library";
type AnalyticsRange = "day" | "week" | "month" | "custom";
type UserProfileTab = "history" | "complaints" | "achievements" | "reviews";
type EmployerProfileTab = "employees" | "reviews" | "shifts";
type VerificationKind = "medbook" | "selfEmployment";
type VerificationStatus = "approved" | "pending" | "rejected";
type LibrarySection = "professions" | "complaintTypes" | "achievements";

type VerificationDocument = {
  title: string;
  fileName: string;
  preview: string;
  submittedAt: string;
  status: VerificationStatus;
  comment?: string;
};

type ResumeDetails = {
  id: number;
  title: string;
  updatedAt: string;
  status: string;
  role: string;
  about: string;
  skills: string[];
  experience: string;
  area: string;
  permissions: string[];
};

type UserComplaint = {
  id: number;
  from: string;
  against: string;
  reason: string;
  type: keyof typeof violationTypes;
  status: "pending" | "reviewing" | "closed";
  date: string;
  note: string;
};

type UserAchievement = {
  id: number;
  title: string;
  description: string;
  icon: string;
  progress: number;
  total: number;
  earned: boolean;
};

const userProfileTabs: { id: UserProfileTab; label: string }[] = [
  { id: "history", label: "История смен" },
  { id: "complaints", label: "Жалобы" },
  { id: "achievements", label: "Достижения" },
  { id: "reviews", label: "Отзывы" },
];

const employerProfileTabs: { id: EmployerProfileTab; label: string }[] = [
  { id: "employees", label: "Сотрудники" },
  { id: "reviews", label: "Отзывы" },
  { id: "shifts", label: "Смены" },
];

const employerProfileDetails = {
  1: {
    description: "Сеть кофеен формата to-go с высокой скоростью найма на смены в центральных районах Москвы.",
    innStatus: {
      status: "Проверен",
      variant: "success",
      document: {
        title: "Проверка ИНН",
        fileName: "7701234567",
        preview: "Код ИНН компании",
        submittedAt: "Проверка выполнена 14 января 2025",
        status: "approved",
      },
    },
    locations: [
      { id: 1, name: "Coffee Lab · Патриаршие", address: "Малая Бронная, 24", contact: "+7 (495) 120-44-18" },
      { id: 2, name: "Coffee Lab · Белорусская", address: "Лесная, 15", contact: "+7 (495) 120-44-19" },
      { id: 3, name: "Coffee Lab · Хамовники", address: "Комсомольский проспект, 28", contact: "+7 (495) 120-44-20" },
    ],
    employees: [
      { id: 1, name: "Анна Миронова", phone: "+7 (985) 110-22-11", role: "HR-менеджер" },
      { id: 2, name: "Илья Фомин", phone: "+7 (985) 110-22-12", role: "Операционный менеджер" },
      { id: 3, name: "Мария Крылова", phone: "+7 (985) 110-22-13", role: "Управляющий точкой" },
    ],
    reviews: [
      { id: 1, author: "Максим Иванов", rating: 5, text: "Хорошая коммуникация и быстрый выход на смену.", date: "18 мая 2025" },
      { id: 2, author: "София Кузнецова", rating: 4, text: "Условия понятные, менеджер всегда на связи.", date: "11 мая 2025" },
    ],
    shifts: [
      { id: 101, title: "Бариста", date: "Сегодня", time: "08:00–16:00", rate: 520, location: "Coffee Lab · Патриаршие", status: "active", peopleLabel: "На смене", peopleCount: 2 },
      { id: 102, title: "Старший бариста", date: "Завтра", time: "10:00–18:00", rate: 610, location: "Coffee Lab · Белорусская", status: "scheduled", peopleLabel: "Откликнувшиеся", peopleCount: 6 },
      { id: 103, title: "Кассир", date: "18 мая", time: "12:00–20:00", rate: 480, location: "Coffee Lab · Хамовники", status: "completed", peopleLabel: "Были на смене", peopleCount: 3 },
    ],
  },
  2: {
    description: "Крупная сеть ресторанов быстрого питания с постоянным набором сотрудников на кассу и кухню.",
    innStatus: {
      status: "Проверяется",
      variant: "pending",
      document: {
        title: "Проверка ИНН",
        fileName: "7701234568",
        preview: "Код ИНН компании",
        submittedAt: "Загружено 3 февраля 2025",
        status: "pending",
      },
    },
    locations: [
      { id: 1, name: "Burger King · Тверская", address: "Тверская, 7", contact: "+7 (495) 221-65-09" },
      { id: 2, name: "Burger King · Павелецкая", address: "Кожевническая, 3", contact: "+7 (495) 221-65-10" },
    ],
    employees: [
      { id: 1, name: "Евгений Серов", phone: "+7 (926) 881-33-44", role: "Директор региона" },
      { id: 2, name: "Ольга Мельник", phone: "+7 (926) 881-33-45", role: "Рекрутер" },
    ],
    reviews: [
      { id: 1, author: "Дмитрий Орлов", rating: 3, text: "В целом нормально, но инструктаж занял дольше ожидаемого.", date: "7 мая 2025" },
    ],
    shifts: [
      { id: 201, title: "Официант", date: "Сегодня", time: "11:00–19:00", rate: 540, location: "Burger King · Тверская", status: "active", peopleLabel: "На смене", peopleCount: 4 },
      { id: 202, title: "Кассир", date: "Завтра", time: "09:00–17:00", rate: 490, location: "Burger King · Павелецкая", status: "scheduled", peopleLabel: "Откликнувшиеся", peopleCount: 8 },
    ],
  },
  3: {
    description: "Премиальная кофейная сеть с акцентом на сервис, обучение и стабильную загрузку точек.",
    innStatus: {
      status: "Проверен",
      variant: "success",
      document: {
        title: "Проверка ИНН",
        fileName: "7701234569",
        preview: "Код ИНН компании",
        submittedAt: "Проверка выполнена 22 декабря 2024",
        status: "approved",
      },
    },
    locations: [
      { id: 1, name: "Starbucks · Арбат", address: "Арбат, 12", contact: "+7 (495) 310-77-42" },
      { id: 2, name: "Starbucks · Сити", address: "Пресненская наб., 8", contact: "+7 (495) 310-77-43" },
    ],
    employees: [
      { id: 1, name: "Полина Рябова", phone: "+7 (901) 700-18-12", role: "HR BP" },
      { id: 2, name: "Алексей Ветров", phone: "+7 (901) 700-18-13", role: "Супервайзер" },
      { id: 3, name: "Наталья Сергеева", phone: "+7 (901) 700-18-14", role: "Менеджер смен" },
    ],
    reviews: [
      { id: 1, author: "Елена Соколова", rating: 5, text: "Очень организованный работодатель, всё по времени и без сюрпризов.", date: "20 мая 2025" },
    ],
    shifts: [
      { id: 301, title: "Бариста", date: "Сегодня", time: "07:00–15:00", rate: 560, location: "Starbucks · Арбат", status: "active", peopleLabel: "На смене", peopleCount: 2 },
      { id: 302, title: "Клинер", date: "21 мая", time: "06:00–10:00", rate: 430, location: "Starbucks · Сити", status: "scheduled", peopleLabel: "Откликнувшиеся", peopleCount: 5 },
    ],
  },
  4: {
    description: "Логистическая компания с быстрым масштабированием и расширением адресной сети по складам и ПВЗ.",
    innStatus: {
      status: "Отклонён",
      variant: "danger",
      document: {
        title: "Проверка ИНН",
        fileName: "7701234570",
        preview: "Код ИНН компании",
        submittedAt: "Загружено 31 мая 2025",
        status: "rejected",
        comment: "Код не совпадает с регистрационными данными компании.",
      },
    },
    locations: [
      { id: 1, name: "Wildberries · Склад Сокол", address: "Ленинградский проспект, 74", contact: "+7 (495) 410-09-55" },
      { id: 2, name: "Wildberries · ПВЗ Фили", address: "Багратионовский проезд, 5", contact: "+7 (495) 410-09-56" },
    ],
    employees: [
      { id: 1, name: "Кирилл Осипов", phone: "+7 (977) 100-22-90", role: "Логист" },
      { id: 2, name: "Дарья Лукина", phone: "+7 (977) 100-22-91", role: "Рекрутер" },
    ],
    reviews: [
      { id: 1, author: "Игорь Смирнов", rating: 2, text: "Были изменения по точке в последний момент.", date: "3 июня 2025" },
    ],
    shifts: [
      { id: 401, title: "Сборщик заказов", date: "Сегодня", time: "09:00–21:00", rate: 700, location: "Wildberries · Склад Сокол", status: "active", peopleLabel: "На смене", peopleCount: 7 },
      { id: 402, title: "Оператор ПВЗ", date: "22 мая", time: "10:00–18:00", rate: 510, location: "Wildberries · ПВЗ Фили", status: "completed", peopleLabel: "Были на смене", peopleCount: 1 },
    ],
  },
} as const;

const adminShiftDetailContent = {
  101: {
    address: "Малая Бронная, 24",
    description: "Нужен бариста на утреннюю смену с уверенной работой на кассе и выдаче. Важно быстро принимать заказы, держать чистоту на баре и помогать команде в час пик.",
    requirements: ["Медкнижка", "Опыт работы с кассой", "Уверенная скорость обслуживания"],
    dress: "Черная футболка и темные брюки, фартук выдаёт кофейня",
    photos: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    ],
  },
  102: {
    address: "Лесная, 15",
    description: "Смена для старшего бариста: контроль открытия точки, проверка заготовок и помощь младшим сотрудникам в час пик.",
    requirements: ["Опыт от 1 года", "Навыки открытия смены", "Коммуникация с командой"],
    dress: "Форма кофейни, закрытая обувь",
    photos: [
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=600&q=80",
    ],
  },
  103: {
    address: "Комсомольский проспект, 28",
    description: "Кассир на дневную смену с фокусом на обслуживание гостей и поддержание порядка в зоне выдачи.",
    requirements: ["Внимательность", "Опыт работы с кассой", "Стрессоустойчивость"],
    dress: "Темный низ, светлый верх, бейдж выдается",
    photos: [
      "https://images.unsplash.com/photo-1481833761820-0509d3217039?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=600&q=80",
    ],
  },
  201: {
    address: "Тверская, 7",
    description: "Официант на дневную смену в ресторан быстрого питания. В задачи входит работа в зале, уборка столов и помощь гостям по выдаче заказа.",
    requirements: ["Опрятный внешний вид", "Готовность работать в зале", "Вежливое общение"],
    dress: "Форма ресторана выдается на точке",
    photos: [
      "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=600&q=80",
    ],
  },
  202: {
    address: "Кожевническая, 3",
    description: "Кассир на точку у вокзала. Нужен человек, который быстро включится в поток и умеет держать качество сервиса под нагрузкой.",
    requirements: ["Базовый опыт в общепите", "Скорость", "Работа с гостями"],
    dress: "Красная футболка, темный низ",
    photos: [
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80",
    ],
  },
  301: {
    address: "Арбат, 12",
    description: "Бариста на утренний поток с задачами по приготовлению напитков, кассе и поддержанию чистоты рабочей зоны.",
    requirements: ["Опыт с кофемашиной", "Пунктуальность", "Аккуратность"],
    dress: "Как на картинке",
    photos: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
    ],
  },
  302: {
    address: "Пресненская наб., 8",
    description: "Клинер на раннюю смену до открытия точки. Основной фокус — порядок в зале и служебных зонах.",
    requirements: ["Аккуратность", "Готовность к раннему выходу"],
    dress: "Свободная рабочая одежда без ярких принтов",
    photos: [
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=600&q=80",
    ],
  },
  401: {
    address: "Ленинградский проспект, 74",
    description: "Сборщик заказов на складскую смену. Нужно быстро ориентироваться по ячейкам, комплектовать заказы и соблюдать темп склада.",
    requirements: ["Готовность к активной работе", "Внимательность", "Без опозданий"],
    dress: "Удобная рабочая одежда, закрытая обувь",
    photos: [
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80",
    ],
  },
  402: {
    address: "Багратионовский проезд, 5",
    description: "Оператор ПВЗ на завершенную смену с выдачей заказов и консультацией клиентов по получению и возврату.",
    requirements: ["Коммуникабельность", "Работа с клиентами", "Ответственность"],
    dress: "Фирменная жилетка и темный низ",
    photos: [
      "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?auto=format&fit=crop&w=600&q=80",
    ],
  },
} as const;

const userProfileDetails = {
  1: {
    gender: "Мужской",
    age: 22,
    guardians: null,
    rating: 4.9,
    shifts: 24,
    points: 1280,
    reliability: "96%",
    streak: "9 смен подряд",
    topRank: "#12",
    level: "Профи",
    medbook: {
      status: "Действует до 14.09.2026",
      variant: "success",
      document: {
        title: "Медицинская книжка",
        fileName: "medbook_maxim_ivanov.pdf",
        preview: "Скан медкнижки · стр. 1/3",
        submittedAt: "Загружено 13 мая 2025",
        status: "approved",
      },
    },
    selfEmployment: {
      status: "Подтверждена",
      variant: "info",
      document: {
        title: "Справка о постановке на учёт",
        fileName: "self-employed_maxim_ivanov.pdf",
        preview: "Справка из приложения «Мой налог»",
        submittedAt: "Загружено 14 мая 2025",
        status: "approved",
      },
    },
    resumes: [
      {
        id: 1,
        title: "Бариста",
        subtitle: "Кофейни, касса, сервис",
        updatedAt: "Обновлено 2 дня назад",
        details: {
          id: 1,
          title: "Бариста · сервис и касса",
          updatedAt: "Обновлено 2 дня назад",
          status: "Основное",
          role: "Бариста",
          about: "Уверенно работаю с кассой, умею быстро обслуживать гостей и поддерживать порядок на точке.",
          skills: ["Работа с кассой", "Общение с гостями", "Приготовление кофе"],
          experience: "1–2 года",
          area: "Москва, Патриаршие",
          permissions: ["Совершеннолетний", "Готов к ночным сменам"],
        },
      },
      {
        id: 2,
        title: "Курьер",
        subtitle: "Пешие доставки по району",
        updatedAt: "Обновлено 9 дней назад",
        details: {
          id: 2,
          title: "Курьер · доставки по району",
          updatedAt: "Обновлено 1 неделю назад",
          status: "Черновик",
          role: "Курьер",
          about: "Знаю район, быстро ориентируюсь на местности и могу брать короткие срочные доставки.",
          skills: ["Ориентация по району", "Пунктуальность"],
          experience: "До 6 месяцев",
          area: "Москва, Хамовники",
          permissions: ["Совершеннолетний"],
        },
      },
    ],
    history: [
      { id: 1, shift: "Бариста", company: "Coffee Lab", date: "12 мая 2025", result: "Смена завершена", income: "4 800 ₽" },
      { id: 2, shift: "Кассир", company: "Burger Point", date: "8 мая 2025", result: "Смена завершена", income: "4 200 ₽" },
      { id: 3, shift: "Курьер", company: "Fresh Box", date: "30 апреля 2025", result: "Смена завершена", income: "3 900 ₽" },
    ],
    complaints: [
      { id: 1, from: "Coffee Lab", against: "Максим Иванов", reason: "Опоздание на смену", type: "late", status: "closed", date: "2 мая 2025", note: "Работодатель подтвердил опоздание на 12 минут." },
    ],
    achievements: [
      { id: 1, title: "Быстрый старт", description: "5 смен за неделю", icon: "⚡", progress: 5, total: 5, earned: true },
      { id: 2, title: "Пунктуальный", description: "10 смен без опозданий", icon: "⏰", progress: 10, total: 10, earned: true },
      { id: 3, title: "Любимчик", description: "50 пятизвёздочных отзывов", icon: "💫", progress: 41, total: 50, earned: false },
      { id: 4, title: "Звезда района", description: "Топ-3 по Патриаршим", icon: "📍", progress: 1, total: 1, earned: true },
    ],
    reviews: [
      { id: 1, author: "Coffee Lab", rating: 5, text: "Очень собранный и вежливый сотрудник.", date: "13 мая 2025" },
      { id: 2, author: "Burger Point", rating: 5, text: "Приехал заранее, быстро включился в работу.", date: "9 мая 2025" },
    ],
  },
  2: {
    gender: "Женский",
    age: 17,
    guardians: { name: "Королёва Марина", phone: "+7 (925) 222-18-40" },
    rating: 4.7,
    shifts: 17,
    points: 940,
    reliability: "92%",
    streak: "5 смен подряд",
    topRank: "#28",
    level: "Опытный",
    medbook: {
      status: "Действует до 01.11.2025",
      variant: "success",
      document: {
        title: "Медицинская книжка",
        fileName: "medbook_anna_petrova.pdf",
        preview: "Скан медкнижки · стр. 1/2",
        submittedAt: "Загружено 10 мая 2025",
        status: "pending",
      },
    },
    selfEmployment: {
      status: "Не подключена",
      variant: "muted",
      document: {
        title: "Справка о самозанятости",
        fileName: "self-employed_anna_petrova.pdf",
        preview: "Загрузка ожидает проверки",
        submittedAt: "Загружено 11 мая 2025",
        status: "pending",
      },
    },
    resumes: [
      {
        id: 1,
        title: "Официант",
        subtitle: "Сервис, работа в зале",
        updatedAt: "Обновлено вчера",
        details: {
          id: 3,
          title: "Официант · сервис и зал",
          updatedAt: "Обновлено вчера",
          status: "Основное",
          role: "Официант",
          about: "Легко общаюсь с гостями, умею держать темп в загруженные часы и работать по стандартам сервиса.",
          skills: ["Работа в зале", "Сервис", "Работа с меню"],
          experience: "6–12 месяцев",
          area: "Москва, Белорусская",
          permissions: ["Несовершеннолетний сотрудник", "Только дневные смены"],
        },
      },
    ],
    history: [
      { id: 1, shift: "Официант", company: "Brunch Daily", date: "15 мая 2025", result: "Смена завершена", income: "4 500 ₽" },
      { id: 2, shift: "Хостес", company: "Terrace Hall", date: "10 мая 2025", result: "Смена завершена", income: "3 700 ₽" },
    ],
    complaints: [],
    achievements: [
      { id: 1, title: "Быстрый старт", description: "5 смен за неделю", icon: "⚡", progress: 5, total: 5, earned: true },
      { id: 2, title: "Без отмен", description: "10 смен без единой отмены", icon: "🛡️", progress: 10, total: 10, earned: true },
      { id: 3, title: "Любимчик", description: "50 пятизвёздочных отзывов", icon: "💫", progress: 12, total: 50, earned: false },
    ],
    reviews: [
      { id: 1, author: "Brunch Daily", rating: 5, text: "Отлично общается с гостями и быстро учится.", date: "16 мая 2025" },
    ],
  },
  3: {
    gender: "Мужской",
    age: 28,
    guardians: null,
    rating: 4.2,
    shifts: 5,
    points: 220,
    reliability: "78%",
    streak: "1 смена подряд",
    topRank: "#96",
    level: "Новичок",
    medbook: {
      status: "Отсутствует",
      variant: "danger",
      document: {
        title: "Медицинская книжка",
        fileName: "medbook_igor_smirnov.pdf",
        preview: "Загружен неполный документ",
        submittedAt: "Загружено 4 мая 2025",
        status: "rejected",
        comment: "Не видна печать медицинского учреждения и срок действия.",
      },
    },
    selfEmployment: {
      status: "Подтверждена",
      variant: "info",
      document: {
        title: "Справка о постановке на учёт",
        fileName: "self-employed_igor_smirnov.pdf",
        preview: "Справка из приложения «Мой налог»",
        submittedAt: "Загружено 5 мая 2025",
        status: "approved",
      },
    },
    resumes: [
      {
        id: 1,
        title: "Грузчик",
        subtitle: "Погрузка, разгрузка, склад",
        updatedAt: "Обновлено 5 дней назад",
        details: {
          id: 4,
          title: "Грузчик · склад и разгрузка",
          updatedAt: "Обновлено 5 дней назад",
          status: "Основное",
          role: "Грузчик",
          about: "Готов к физической работе, умею быстро включаться в складские процессы и соблюдать технику безопасности.",
          skills: ["Погрузка", "Разгрузка", "Складские работы"],
          experience: "До 6 месяцев",
          area: "Москва, Сокол",
          permissions: ["Совершеннолетний", "Готов к тяжёлым сменам"],
        },
      },
    ],
    history: [
      { id: 1, shift: "Грузчик", company: "City Store", date: "11 мая 2025", result: "Смена завершена", income: "3 200 ₽" },
    ],
    complaints: [
      { id: 1, from: "City Store", against: "Игорь Смирнов", reason: "Невыход на смену", type: "no_show", status: "reviewing", date: "5 мая 2025", note: "Работодатель ожидает комментарий пользователя." },
      { id: 2, from: "Warehouse Hub", against: "Игорь Смирнов", reason: "Нарушение дресс-кода", type: "condition", status: "closed", date: "27 апреля 2025", note: "Предупреждение без блокировки." },
    ],
    achievements: [
      { id: 1, title: "Первый выход", description: "Завершить первую смену", icon: "🌱", progress: 1, total: 1, earned: true },
      { id: 2, title: "Марафонец", description: "30 дней подряд", icon: "🏃", progress: 3, total: 30, earned: false },
    ],
    reviews: [
      { id: 1, author: "City Store", rating: 4, text: "Хорошо отработал, но нужна стабильность.", date: "12 мая 2025" },
    ],
  },
  4: {
    gender: "Женский",
    age: 31,
    guardians: null,
    rating: 5,
    shifts: 31,
    points: 1680,
    reliability: "99%",
    streak: "14 смен подряд",
    topRank: "#3",
    level: "Эксперт",
    medbook: {
      status: "Проверена и действительна",
      variant: "success",
      document: {
        title: "Медицинская книжка",
        fileName: "medbook_elena_sokolova.pdf",
        preview: "Скан медкнижки · все страницы доступны",
        submittedAt: "Загружено 28 апреля 2025",
        status: "approved",
      },
    },
    selfEmployment: {
      status: "Подтверждена",
      variant: "info",
      document: {
        title: "Справка о постановке на учёт",
        fileName: "self-employed_elena_sokolova.pdf",
        preview: "Справка из приложения «Мой налог»",
        submittedAt: "Загружено 28 апреля 2025",
        status: "approved",
      },
    },
    resumes: [
      {
        id: 1,
        title: "Повар",
        subtitle: "Горячий цех, заготовки",
        updatedAt: "Обновлено 3 дня назад",
        details: {
          id: 5,
          title: "Повар · горячий цех",
          updatedAt: "Обновлено 3 дня назад",
          status: "Основное",
          role: "Повар",
          about: "Работаю на горячем цехе, хорошо держу темп и умею быстро входить в процессы кухни.",
          skills: ["Горячий цех", "Заготовки", "Соблюдение СанПиН"],
          experience: "3–5 лет",
          area: "Москва, Арбат",
          permissions: ["Совершеннолетний", "Готова к ночным сменам"],
        },
      },
      {
        id: 2,
        title: "Су-шеф",
        subtitle: "Управление сменой кухни",
        updatedAt: "Обновлено 12 дней назад",
        details: {
          id: 6,
          title: "Су-шеф · управление сменой",
          updatedAt: "Обновлено 12 дней назад",
          status: "Черновик",
          role: "Су-шеф",
          about: "Могу координировать кухню, помогать в распределении задач и поддерживать стандарты выдачи.",
          skills: ["Управление сменой", "Контроль качества", "Обучение сотрудников"],
          experience: "Более 5 лет",
          area: "Москва, Центр",
          permissions: ["Совершеннолетний", "Полная занятость"],
        },
      },
    ],
    history: [
      { id: 1, shift: "Повар", company: "Urban Kitchen", date: "18 мая 2025", result: "Смена завершена", income: "6 800 ₽" },
      { id: 2, shift: "Повар", company: "Family Bistro", date: "13 мая 2025", result: "Смена завершена", income: "6 300 ₽" },
    ],
    complaints: [],
    achievements: [
      { id: 1, title: "Профессионал", description: "50 смен", icon: "💎", progress: 31, total: 50, earned: false },
      { id: 2, title: "Без отмен", description: "50 смен без единой отмены", icon: "🛡️", progress: 31, total: 50, earned: false },
      { id: 3, title: "Топ района", description: "Топ-3 по району", icon: "📍", progress: 1, total: 1, earned: true },
      { id: 4, title: "Пунктуальный", description: "10 смен без опозданий", icon: "⏰", progress: 10, total: 10, earned: true },
    ],
    reviews: [
      { id: 1, author: "Urban Kitchen", rating: 5, text: "Сильный специалист, можно ставить на загруженные дни.", date: "19 мая 2025" },
      { id: 2, author: "Family Bistro", rating: 5, text: "Все четко, аккуратно и очень профессионально.", date: "14 мая 2025" },
    ],
  },
  5: {
    gender: "Мужской",
    age: 19,
    guardians: null,
    rating: 3.9,
    shifts: 2,
    points: 80,
    reliability: "70%",
    streak: "0",
    topRank: "#154",
    level: "Старт",
    medbook: {
      status: "Отсутствует",
      variant: "danger",
      document: {
        title: "Медицинская книжка",
        fileName: "medbook_dmitry_orlov.pdf",
        preview: "Файл не загружен",
        submittedAt: "Документ не предоставлен",
        status: "pending",
      },
    },
    selfEmployment: {
      status: "Не подключена",
      variant: "muted",
      document: {
        title: "Справка о самозанятости",
        fileName: "self-employed_dmitry_orlov.pdf",
        preview: "Файл не загружен",
        submittedAt: "Документ не предоставлен",
        status: "pending",
      },
    },
    resumes: [
      {
        id: 1,
        title: "Промоутер",
        subtitle: "Раздача листовок, акции",
        updatedAt: "Обновлено 1 день назад",
        details: {
          id: 7,
          title: "Промоутер · акции и раздача материалов",
          updatedAt: "Обновлено 1 день назад",
          status: "Основное",
          role: "Промоутер",
          about: "Легко иду на контакт с людьми, могу работать на раздаче и в промо-акциях в торговых точках.",
          skills: ["Коммуникация", "Промо-акции", "Работа на улице"],
          experience: "Без опыта",
          area: "Москва, Юго-Запад",
          permissions: ["Совершеннолетний"],
        },
      },
    ],
    history: [],
    complaints: [
      { id: 1, from: "Promo Star", against: "Дмитрий Орлов", reason: "Отмена в день смены", type: "no_show", status: "closed", date: "6 мая 2025", note: "С пользователя списаны баллы надежности." },
    ],
    achievements: [
      { id: 1, title: "Первый отклик", description: "Откликнуться на первую смену", icon: "🌱", progress: 1, total: 1, earned: true },
    ],
    reviews: [],
  },
  6: {
    gender: "Женский",
    age: 26,
    guardians: null,
    rating: 4.8,
    shifts: 28,
    points: 1410,
    reliability: "95%",
    streak: "8 смен подряд",
    topRank: "#9",
    level: "Профи",
    medbook: {
      status: "Действует до 20.12.2025",
      variant: "success",
      document: {
        title: "Медицинская книжка",
        fileName: "medbook_sofia_kuznetsova.pdf",
        preview: "Скан медкнижки · страницы проверены",
        submittedAt: "Загружено 18 апреля 2025",
        status: "approved",
      },
    },
    selfEmployment: {
      status: "Подтверждена",
      variant: "info",
      document: {
        title: "Справка о постановке на учёт",
        fileName: "self-employed_sofia_kuznetsova.pdf",
        preview: "Справка из приложения «Мой налог»",
        submittedAt: "Загружено 19 апреля 2025",
        status: "approved",
      },
    },
    resumes: [
      {
        id: 1,
        title: "Бариста",
        subtitle: "Кофе, латте-арт, касса",
        updatedAt: "Обновлено 4 дня назад",
        details: {
          id: 8,
          title: "Бариста · кофе и сервис",
          updatedAt: "Обновлено 4 дня назад",
          status: "Основное",
          role: "Бариста",
          about: "Работаю с кофе, держу сервис и умею быть полезной на кассе и в зале одновременно.",
          skills: ["Латте-арт", "Кофе", "Касса"],
          experience: "2–3 года",
          area: "Москва, Хамовники",
          permissions: ["Совершеннолетний", "Готова к утренним сменам"],
        },
      },
      {
        id: 2,
        title: "Продавец",
        subtitle: "Работа с гостями и витриной",
        updatedAt: "Обновлено 2 недели назад",
        details: {
          id: 9,
          title: "Продавец · витрина и гости",
          updatedAt: "Обновлено 2 недели назад",
          status: "Черновик",
          role: "Продавец",
          about: "Умею работать с покупателями, следить за выкладкой и поддерживать порядок в торговом зале.",
          skills: ["Выкладка", "Консультации", "Работа с витриной"],
          experience: "1–2 года",
          area: "Москва, Фрунзенская",
          permissions: ["Совершеннолетний"],
        },
      },
    ],
    history: [
      { id: 1, shift: "Бариста", company: "Corner Coffee", date: "17 мая 2025", result: "Смена завершена", income: "5 100 ₽" },
      { id: 2, shift: "Продавец", company: "Daily Market", date: "9 мая 2025", result: "Смена завершена", income: "4 000 ₽" },
    ],
    complaints: [],
    achievements: [
      { id: 1, title: "Пунктуальный", description: "10 смен без опозданий", icon: "⏰", progress: 10, total: 10, earned: true },
      { id: 2, title: "Звезда района", description: "Топ-3 по району", icon: "📍", progress: 1, total: 1, earned: true },
      { id: 3, title: "Любимчик", description: "50 пятизвёздочных отзывов", icon: "💫", progress: 24, total: 50, earned: false },
    ],
    reviews: [
      { id: 1, author: "Corner Coffee", rating: 5, text: "Очень приятная в работе и с гостями.", date: "18 мая 2025" },
    ],
  },
} as const;

const adminShiftPeopleByCount = {
  1: [1],
  2: [1, 2],
  3: [1, 2, 3],
  4: [1, 2, 3, 4],
  5: [1, 2, 3, 4, 5],
  6: [1, 2, 3, 4, 5, 6],
  7: [1, 2, 3, 4, 5, 6, 1],
  8: [1, 2, 3, 4, 5, 6, 1, 2],
} as const;

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState<AnalyticsRange>("week");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [activeUserProfileTab, setActiveUserProfileTab] = useState<UserProfileTab>("history");
  const [selectedEmployerId, setSelectedEmployerId] = useState<number | null>(null);
  const [activeEmployerProfileTab, setActiveEmployerProfileTab] = useState<EmployerProfileTab>("employees");
  const [selectedEmployerShiftId, setSelectedEmployerShiftId] = useState<number | null>(null);
  const [openedVerification, setOpenedVerification] = useState<VerificationKind | null>(null);
  const [openedEmployerInnVerification, setOpenedEmployerInnVerification] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null);
  const [verificationComment, setVerificationComment] = useState("");
  const [employerSearch, setEmployerSearch] = useState("");
  const [employerFilter, setEmployerFilter] = useState("Все");
  const [shiftSearch, setShiftSearch] = useState("");
  const [shiftFilter, setShiftFilter] = useState("Все");
  const [complaintSearch, setComplaintSearch] = useState("");
  const [complaintFilter, setComplaintFilter] = useState("Все");
  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewFilter, setReviewFilter] = useState("Все");
  const [selectedComplaintPhoto, setSelectedComplaintPhoto] = useState<string | null>(null);
  const [librarySection, setLibrarySection] = useState<LibrarySection>("professions");
  const [professions, setProfessions] = useState(initialLibraryProfessions);
  const [complaintTypesLibrary, setComplaintTypesLibrary] = useState(initialLibraryComplaintTypes);
  const [achievementsLibrary, setAchievementsLibrary] = useState(initialLibraryAchievements);
  const [professionSearch, setProfessionSearch] = useState("");
  const [professionForm, setProfessionForm] = useState({ name: "" });
  const [complaintTypeSearch, setComplaintTypeSearch] = useState("");
  const [complaintTypeForm, setComplaintTypeForm] = useState({ name: "", audience: "Обе стороны" });
  const [achievementSearch, setAchievementSearch] = useState("");
  const [achievementForm, setAchievementForm] = useState({
    id: null as number | null,
    title: "",
    description: "",
    illustration: "",
    trigger: "",
    status: "active",
  });
  const [isAchievementModalOpen, setIsAchievementModalOpen] = useState(false);
  const [customRange, setCustomRange] = useState<{ from?: Date; to?: Date }>({
    from: new Date(2025, 4, 1),
    to: new Date(2025, 4, 31),
  });
  document.title = activeTab === "library" ? "GIGO - Библиотека" : "GIGO - Admin Dashboard";
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date(2025, 4, 1));
  const navigate = useNavigate();
  const selectedUser = useMemo(() => userDirectory.find((user) => user.id === selectedUserId) ?? null, [selectedUserId]);
  const selectedUserDetails = selectedUserId ? userProfileDetails[selectedUserId as keyof typeof userProfileDetails] : null;
  const selectedEmployer = useMemo(() => employersDirectory.find((employer) => employer.id === selectedEmployerId) ?? null, [selectedEmployerId]);
  const selectedEmployerDetails = selectedEmployerId ? employerProfileDetails[selectedEmployerId as keyof typeof employerProfileDetails] : null;
  const selectedEmployerShift = selectedEmployerDetails?.shifts.find((shift) => shift.id === selectedEmployerShiftId) ?? null;
  const selectedEmployerShiftContent = selectedEmployerShiftId
    ? adminShiftDetailContent[selectedEmployerShiftId as keyof typeof adminShiftDetailContent] ?? null
    : null;
  const selectedEmployerShiftUsers = selectedEmployerShift
    ? (adminShiftPeopleByCount[selectedEmployerShift.peopleCount as keyof typeof adminShiftPeopleByCount] ?? []).map((userId) => {
        const user = userDirectory.find((item) => item.id === userId);
        if (!user) return null;
        return user;
      }).filter((user): user is (typeof userDirectory)[number] => user !== null)
    : [];
  const openedVerificationData =
    openedVerification && selectedUserDetails
      ? openedVerification === "medbook"
        ? selectedUserDetails.medbook
        : selectedUserDetails.selfEmployment
      : null;
  const openedEmployerInnVerificationData = openedEmployerInnVerification && selectedEmployerDetails ? selectedEmployerDetails.innStatus : null;
  const selectedResume =
    selectedResumeId && selectedUserDetails
      ? selectedUserDetails.resumes.find((resume) => resume.id === selectedResumeId)?.details ?? null
      : null;
  const filteredEmployers = useMemo(() => {
    const normalizedSearch = employerSearch.trim().toLowerCase();

    return employersDirectory.filter((employer) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        employer.name.toLowerCase().includes(normalizedSearch) ||
        employer.inn.includes(normalizedSearch) ||
        employer.phone.toLowerCase().includes(normalizedSearch);

      const matchesFilter =
        employerFilter === "Все" ||
        (employerFilter === "1–5 адресов" && employer.locationsCount >= 1 && employer.locationsCount <= 5) ||
        (employerFilter === "6–10 адресов" && employer.locationsCount >= 6 && employer.locationsCount <= 10) ||
        (employerFilter === "10+ адресов" && employer.locationsCount > 10);

      return matchesSearch && matchesFilter;
    });
  }, [employerFilter, employerSearch]);

  const filteredShifts = useMemo(() => {
    const normalizedSearch = shiftSearch.trim().toLowerCase();

    return shifts.filter((shift) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        shift.title.toLowerCase().includes(normalizedSearch) ||
        shift.company.toLowerCase().includes(normalizedSearch) ||
        shift.date.toLowerCase().includes(normalizedSearch);

      const matchesFilter =
        shiftFilter === "Все" ||
        (shiftFilter === "Активные" && shift.status === "active") ||
        (shiftFilter === "Запланированные" && shift.status === "scheduled") ||
        (shiftFilter === "Завершенные" && shift.status === "completed");

      return matchesSearch && matchesFilter;
    });
  }, [shiftFilter, shiftSearch]);

  const filteredComplaints = useMemo(() => {
    const normalizedSearch = complaintSearch.trim().toLowerCase();

    return recentComplaints.filter((complaint) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        complaint.reason.toLowerCase().includes(normalizedSearch) ||
        complaint.from.toLowerCase().includes(normalizedSearch) ||
        complaint.against.toLowerCase().includes(normalizedSearch) ||
        complaint.comment.toLowerCase().includes(normalizedSearch);

      const matchesFilter =
        complaintFilter === "Все" ||
        (complaintFilter === "Ожидают" && complaint.status === "pending") ||
        (complaintFilter === "На рассмотрении" && complaint.status === "reviewing") ||
        (complaintFilter === "Закрыты" && complaint.status === "closed");

      return matchesSearch && matchesFilter;
    });
  }, [complaintFilter, complaintSearch]);

  const filteredReviews = useMemo(() => {
    const normalizedSearch = reviewSearch.trim().toLowerCase();

    return reviews.filter((review) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        review.from.toLowerCase().includes(normalizedSearch) ||
        review.about.toLowerCase().includes(normalizedSearch) ||
        review.text.toLowerCase().includes(normalizedSearch);

      const matchesFilter =
        reviewFilter === "Все" ||
        (reviewFilter === "Одобренные" && review.status === "approved") ||
        (reviewFilter === "С жалобой" && review.status === "flagged") ||
        (reviewFilter === "Подозрительные" && review.status === "suspicious");

      return matchesSearch && matchesFilter;
    });
  }, [reviewFilter, reviewSearch]);

  const filteredProfessions = useMemo(() => {
    const normalizedSearch = professionSearch.trim().toLowerCase();

    return professions.filter((profession) => (
      normalizedSearch.length === 0 ||
      profession.name.toLowerCase().includes(normalizedSearch)
    ));
  }, [professionSearch, professions]);

  const filteredComplaintTypesLibrary = useMemo(() => {
    const normalizedSearch = complaintTypeSearch.trim().toLowerCase();

    return complaintTypesLibrary.filter((item) => (
      normalizedSearch.length === 0 ||
      item.name.toLowerCase().includes(normalizedSearch) ||
      item.audience.toLowerCase().includes(normalizedSearch)
    ));
  }, [complaintTypeSearch, complaintTypesLibrary]);

  const filteredAchievementsLibrary = useMemo(() => {
    const normalizedSearch = achievementSearch.trim().toLowerCase();

    return achievementsLibrary.filter((item) => (
      normalizedSearch.length === 0 ||
      item.title.toLowerCase().includes(normalizedSearch) ||
      item.description.toLowerCase().includes(normalizedSearch) ||
      item.trigger.toLowerCase().includes(normalizedSearch)
    ));
  }, [achievementSearch, achievementsLibrary]);

  const resetProfilePanels = () => {
    setOpenedVerification(null);
    setSelectedResumeId(null);
    setVerificationComment("");
  };

  const resetEmployerPanels = () => {
    setOpenedEmployerInnVerification(false);
    setSelectedEmployerShiftId(null);
    setVerificationComment("");
  };

  const renderComplaintCard = (item: UserComplaint) => {
    const vtype = violationTypes[item.type];

    return (
      <div key={item.id} className="p-4 border-2 border-border rounded-2xl hover:border-primary transition-all">
        <div className="flex flex-col md:flex-row md:items-start justify-between mb-4 gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium">{item.reason}</h4>
              {vtype && <span className={`px-2 py-0.5 rounded-full text-xs ${vtype.color}`}>{vtype.label}</span>}
            </div>
            <div className="text-sm text-muted-foreground space-y-0.5">
              <div>От: <span className="text-foreground">{item.from}</span></div>
              <div>На: <span className="text-foreground">{item.against}</span></div>
              <div className="text-xs">{item.date}</div>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs self-start ${
            item.status === "pending" ? "bg-yellow-100 text-yellow-700" :
            item.status === "closed" ? "bg-green-100 text-green-700" :
            "bg-blue-100 text-blue-700"
          }`}>
            {item.status === "pending" ? "Ожидает" : item.status === "closed" ? "Закрыта" : "На рассмотрении"}
          </span>
        </div>
        <div className="flex items-center gap-2 mb-3 p-2 bg-muted rounded-xl text-sm text-muted-foreground">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{item.note}</span>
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
        </div>
      </div>
    );
  };

  const navItems: { id: Tab; label: string; icon: typeof TrendingUp; badge?: string }[] = [
    { id: "overview", label: "Обзор", icon: TrendingUp },
    { id: "analytics", label: "Аналитика", icon: BarChart2 },
    { id: "users", label: "Пользователи", icon: Users },
    { id: "companies", label: "Работодатели", icon: Building2 },
    { id: "shifts", label: "Смены", icon: Briefcase },
    { id: "complaints", label: "Жалобы", icon: Flag, badge: "12" },
    { id: "library", label: "Библиотека", icon: CalendarDays },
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

      <div className="hidden md:flex md:w-64 md:flex-shrink-0 bg-gradient-to-b from-[#0F172A] to-[#1E293B] text-white p-6 flex-col">
        <NavContent />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Overview */}
        {activeTab === "overview" && (
          <div className="p-4 md:p-8">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white p-5 md:p-7 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.18),transparent_24%)]" />
              <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs mb-3">
                    <TrendingUp className="w-4 h-4" />
                    Состояние платформы
                  </div>
                  <h2 className="text-2xl md:text-4xl mb-2">Обзор платформы</h2>
                  <p className="text-sm md:text-base text-white/70 max-w-2xl">
                    Главные показатели, новые пользователи и последние сигналы по работе сервиса в одном месте.
                  </p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full md:w-auto">
                  {stats.map((stat, i) => (
                    <div key={i} className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                      <div className="text-2xl">{stat.value}</div>
                      <div className="text-xs text-white/70">{stat.label}</div>
                      <div className="text-[11px] text-white/55 mt-1">{stat.change}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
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
                    Здесь отображаются реальные данные по работникам: контакты и ключевые статусы профиля.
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
                  <p className="text-sm text-muted-foreground">Список работников с номером телефона и статусами документов</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Только работники</span>
                </div>
              </div>

              <div className="rounded-[24px] bg-gradient-to-r from-muted/60 to-background border border-border/50 p-3 md:p-4 mb-4">
                <div className="flex flex-col lg:flex-row gap-3">
                  <input type="search" placeholder="Поиск по имени или номеру телефона..." className="flex-1 h-12 px-4 bg-background rounded-2xl border border-border/60 focus:outline-none focus:ring-2 focus:ring-primary" />
                  <select className="h-12 min-w-[220px] px-4 bg-background rounded-2xl border border-border/60 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    {workerFilters.map((filter) => (
                      <option key={filter}>{filter}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-hidden rounded-[24px] border border-border/60">
                <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_72px] items-center gap-3 bg-muted/50 px-4 py-3 text-[11px] uppercase tracking-wide text-muted-foreground/80 md:px-5">
                  <div>Имя</div>
                  <div>Номер телефона</div>
                  <div>Дата регистрации</div>
                  <div>Закрытые смены</div>
                  <div>Медкнижка / Самозанятость</div>
                  <div className="text-center">Профиль</div>
                </div>
                <div className="divide-y divide-border/60 bg-background">
                  {userDirectory.map((user) => (
                    <div key={user.id} className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_72px] items-center gap-3 px-4 py-4 md:px-5">
                      <div className="text-sm font-medium text-foreground">{user.name}</div>
                      <div className="text-sm text-muted-foreground">{user.phone}</div>
                      <div className="text-sm text-muted-foreground">{user.registeredAt}</div>
                      <div className="text-sm text-foreground">{user.completedShifts}</div>
                      <div className="flex flex-wrap gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs ${user.medbook ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                          Медкнижка: {user.medbook ? "есть" : "нет"}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs ${user.selfEmployed ? "bg-blue-100 text-blue-700" : "bg-muted text-muted-foreground"}`}>
                          Самозанятость: {user.selfEmployed ? "есть" : "нет"}
                        </span>
                      </div>
                      <div className="flex justify-center">
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm hover:opacity-90 transition-opacity"
                          aria-label={`Открыть профиль ${user.name}`}
                          onClick={() => {
                            setSelectedUserId(user.id);
                            setActiveUserProfileTab("history");
                          }}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {selectedUser && selectedUserDetails && (
              <div className="fixed inset-y-0 left-0 right-0 z-30 md:left-64">
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setSelectedUserId(null)} />
                <div className="absolute inset-0 overflow-y-auto p-4 md:p-6">
                  <div className="min-h-full bg-card rounded-[28px] shadow-2xl border border-border/60 overflow-hidden">
                    <div className="sticky top-0 z-10 flex flex-col gap-4 border-b border-border/60 bg-card px-5 py-5 md:px-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h3 className="text-2xl md:text-3xl">{selectedUser.name}</h3>
                            <span className="px-3 py-1 rounded-full bg-muted text-sm text-muted-foreground">{selectedUserDetails.gender}</span>
                            <span className="px-3 py-1 rounded-full bg-muted text-sm text-muted-foreground">{selectedUserDetails.age} лет</span>
                          </div>
                          {selectedUserDetails.age < 18 && selectedUserDetails.guardians && (
                            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
                              <div className="font-medium">Опекун: {selectedUserDetails.guardians.name}</div>
                              <div>Номер: {selectedUserDetails.guardians.phone}</div>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUserId(null);
                            resetProfilePanels();
                          }}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                          aria-label="Закрыть профиль"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <button className="inline-flex h-11 items-center justify-center rounded-2xl bg-red-600 px-5 text-sm text-white shadow-sm hover:bg-red-700 transition-colors">
                          Заблокировать пользователя
                        </button>
                      </div>
                    </div>

                    <div className="p-5 md:p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
                    {[
                      { label: "Рейтинг", value: selectedUserDetails.rating },
                      { label: "Кол-во смен", value: selectedUserDetails.shifts },
                      { label: "Баллы", value: selectedUserDetails.points },
                      { label: "Надежность", value: selectedUserDetails.reliability },
                      { label: "Серия", value: selectedUserDetails.streak },
                      { label: "Номер в топе", value: selectedUserDetails.topRank },
                      { label: "Уровень", value: selectedUserDetails.level },
                    ].map((item) => (
                      <div key={item.label} className="rounded-2xl bg-muted/60 px-4 py-4 border border-border/40">
                        <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">{item.label}</div>
                        <div className="text-lg md:text-xl font-medium text-foreground">{item.value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenedVerification("medbook");
                        setVerificationComment(selectedUserDetails.medbook.document.comment ?? "");
                        setSelectedResumeId(null);
                      }}
                      className="rounded-3xl border border-border/60 bg-background px-5 py-4 text-left hover:border-primary hover:bg-muted/30 transition-colors"
                    >
                      <div className="mb-3 text-sm text-muted-foreground">Информация о медкнижке</div>
                      <span className={`inline-flex rounded-full px-3 py-1 text-sm ${
                        selectedUserDetails.medbook.variant === "success"
                          ? "bg-emerald-100 text-emerald-700"
                          : selectedUserDetails.medbook.variant === "danger"
                            ? "bg-red-100 text-red-700"
                            : "bg-muted text-muted-foreground"
                      }`}>
                        {selectedUserDetails.medbook.status}
                      </span>
                      <div className="mt-3 text-sm text-primary">Открыть документ и верификацию</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenedVerification("selfEmployment");
                        setVerificationComment(selectedUserDetails.selfEmployment.document.comment ?? "");
                        setSelectedResumeId(null);
                      }}
                      className="rounded-3xl border border-border/60 bg-background px-5 py-4 text-left hover:border-primary hover:bg-muted/30 transition-colors"
                    >
                      <div className="mb-3 text-sm text-muted-foreground">Информация о самозанятости</div>
                      <span className={`inline-flex rounded-full px-3 py-1 text-sm ${
                        selectedUserDetails.selfEmployment.variant === "info"
                          ? "bg-blue-100 text-blue-700"
                          : selectedUserDetails.selfEmployment.variant === "danger"
                            ? "bg-red-100 text-red-700"
                            : "bg-muted text-muted-foreground"
                      }`}>
                        {selectedUserDetails.selfEmployment.status}
                      </span>
                      <div className="mt-3 text-sm text-primary">Открыть документ и верификацию</div>
                    </button>
                  </div>

                  <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h4 className="text-lg">Список резюме</h4>
                      <span className="text-sm text-muted-foreground">{selectedUserDetails.resumes.length} шт.</span>
                    </div>
                    <div className="space-y-3">
                      {selectedUserDetails.resumes.map((resume) => (
                        <button
                          key={resume.id}
                          type="button"
                          onClick={() => {
                            setSelectedResumeId(resume.id);
                            setOpenedVerification(null);
                          }}
                          className="flex w-full flex-col gap-3 rounded-2xl bg-muted/60 px-4 py-4 text-left md:flex-row md:items-center md:justify-between hover:bg-muted transition-colors"
                        >
                          <div>
                            <div className="font-medium text-foreground">{resume.title}</div>
                            <div className="text-sm text-muted-foreground">{resume.subtitle}</div>
                          </div>
                          <div className="text-sm text-muted-foreground">{resume.updatedAt}</div>
                        </button>
                      ))}
                    </div>
                  </div>


                  <div className="overflow-hidden rounded-3xl border border-border/60 bg-background">
                    <div className="border-b border-border/60 px-5 pt-5">
                      <div className="flex flex-wrap gap-2 pb-4">
                        {userProfileTabs.map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveUserProfileTab(tab.id)}
                            className={`rounded-2xl px-4 py-2 text-sm transition-colors ${
                              activeUserProfileTab === tab.id
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-5">
                      {activeUserProfileTab === "history" && (
                        <div className="space-y-3">
                          {selectedUserDetails.history.length > 0 ? (
                            selectedUserDetails.history.map((item) => (
                              <div key={item.id} className="flex flex-col gap-3 rounded-2xl bg-muted/60 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
                                <div>
                                  <div className="font-medium">{item.shift} · {item.company}</div>
                                  <div className="text-sm text-muted-foreground">{item.date}</div>
                                </div>
                                <div className="flex flex-col lg:items-end">
                                  <div className="text-sm text-foreground">{item.result}</div>
                                  <div className="text-sm font-medium text-primary">{item.income}</div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-sm text-muted-foreground">Пока нет отработанных смен.</div>
                          )}
                        </div>
                      )}

                      {activeUserProfileTab === "complaints" && (
                        <div className="space-y-3">
                          {selectedUserDetails.complaints.length > 0 ? (
                            selectedUserDetails.complaints.map((item) => renderComplaintCard(item))
                          ) : (
                            <div className="text-sm text-muted-foreground">Жалоб на пользователя нет.</div>
                          )}
                        </div>
                      )}

                      {activeUserProfileTab === "achievements" && (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                          {selectedUserDetails.achievements.map((item) => (
                            <div
                              key={item.id}
                              className={`bg-card rounded-2xl p-3 shadow-lg ${item.earned ? "border-2 border-primary" : "opacity-60"}`}
                            >
                              <div className="flex items-start gap-2 mb-2">
                                <div className="text-2xl flex-shrink-0">{item.icon}</div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-sm mb-0.5 truncate">{item.title}</h4>
                                  <p className="text-[10px] leading-tight text-muted-foreground line-clamp-2">{item.description}</p>
                                </div>
                                {item.earned && <span className="text-green-500 text-xs flex-shrink-0">✓</span>}
                              </div>
                              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${item.earned ? "bg-green-500" : "bg-primary"}`}
                                  style={{ width: `${(item.progress / item.total) * 100}%` }}
                                />
                              </div>
                              <div className="text-[10px] text-muted-foreground mt-1 text-right">{item.progress}/{item.total}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {activeUserProfileTab === "reviews" && (
                        <div className="space-y-3">
                          {selectedUserDetails.reviews.length > 0 ? (
                            selectedUserDetails.reviews.map((item) => (
                              <div key={item.id} className="rounded-2xl bg-muted/60 px-4 py-4">
                                <div className="mb-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                  <div className="font-medium text-foreground">{item.author}</div>
                                  <div className="text-sm text-amber-600">★ {item.rating}</div>
                                </div>
                                <div className="mb-1 text-sm text-foreground">{item.text}</div>
                                <div className="text-sm text-muted-foreground">{item.date}</div>
                              </div>
                            ))
                          ) : (
                            <div className="text-sm text-muted-foreground">Отзывов пока нет.</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedUser && selectedUserDetails && openedVerificationData && (
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 md:left-64">
                <div className="absolute inset-0" onClick={() => { setOpenedVerification(null); setVerificationComment(""); }} />
                <div className="relative z-10 max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-[32px] bg-card shadow-2xl border border-border/60">
                  <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border/60 bg-card px-6 py-5">
                    <div>
                      <h4 className="text-2xl">{openedVerificationData.document.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{openedVerificationData.document.submittedAt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenedVerification(null);
                        setVerificationComment("");
                      }}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                      aria-label="Закрыть окно документа"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 p-6 xl:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-3xl border border-dashed border-border/70 bg-muted/30 p-5">
                      <div className="text-sm text-muted-foreground mb-2">Приложенный файл</div>
                      <div className="rounded-2xl bg-card px-4 py-4 border border-border/60">
                        <div className="font-medium text-foreground">{openedVerificationData.document.fileName}</div>
                        <div className="text-sm text-muted-foreground mt-1">{openedVerificationData.document.preview}</div>
                        <div className="mt-4 h-[420px] rounded-2xl bg-gradient-to-br from-slate-100 via-white to-slate-200 border border-border/60 flex items-center justify-center text-center px-6 text-sm text-muted-foreground">
                          Предпросмотр документа для проверки администратором
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-border/60 bg-card p-5 space-y-4">
                      <div>
                        <div className="text-sm text-muted-foreground mb-2">Статус проверки</div>
                        <span className={`inline-flex rounded-full px-3 py-1 text-sm ${
                          openedVerificationData.document.status === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : openedVerificationData.document.status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}>
                          {openedVerificationData.document.status === "approved"
                            ? "Подтверждено"
                            : openedVerificationData.document.status === "rejected"
                              ? "Отклонено"
                              : "Ожидает проверки"}
                        </span>
                      </div>

                      <div>
                        <label className="text-sm text-muted-foreground">Комментарий при отклонении</label>
                        <textarea
                          value={verificationComment}
                          onChange={(event) => setVerificationComment(event.target.value)}
                          placeholder="Например: не виден срок действия, не читается печать, загружен не тот документ"
                          className="mt-2 min-h-32 w-full rounded-2xl border border-border/60 bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-3 text-sm text-white hover:bg-green-700 transition-colors">
                          <CheckCircle className="w-4 h-4" />
                          Подтвердить
                        </button>
                        <button className="inline-flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 hover:bg-red-100 transition-colors">
                          <XCircle className="w-4 h-4" />
                          Отклонить
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedUser && selectedUserDetails && selectedResume && (
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 md:left-64">
                <div className="absolute inset-0" onClick={() => setSelectedResumeId(null)} />
                <div className="relative z-10 max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-[32px] bg-background shadow-2xl border border-border/60">
                  <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-card px-6 py-5">
                    <div>
                      <h4 className="text-2xl">Просмотр резюме</h4>
                      <p className="text-sm text-muted-foreground mt-1">{selectedResume.updatedAt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedResumeId(null)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                      aria-label="Закрыть окно резюме"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 space-y-6">
                    <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h5 className="text-2xl">{selectedResume.title}</h5>
                          <p className="mt-1 text-muted-foreground">{selectedResume.role}</p>
                        </div>
                        <span className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">{selectedResume.status}</span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-2xl bg-muted p-4">
                          <div className="text-sm text-muted-foreground">Статус</div>
                          <div className="mt-2 text-base">{selectedResume.status}</div>
                        </div>
                        <div className="rounded-2xl bg-muted p-4">
                          <div className="text-sm text-muted-foreground">Опыт</div>
                          <div className="mt-2 text-base">{selectedResume.experience}</div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
                      <div className="text-sm text-muted-foreground">Описание и навыки</div>
                      <p className="leading-relaxed text-foreground">{selectedResume.about}</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedResume.skills.map((skill) => (
                          <span key={skill} className="rounded-full bg-muted px-3 py-2 text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
                      <div className="text-sm text-muted-foreground">Локация</div>
                      <div className="text-base">{selectedResume.area}</div>
                    </div>

                    <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
                      <div className="text-sm text-muted-foreground">Разрешения</div>
                      <div className="space-y-2">
                        {selectedResume.permissions.map((permission) => (
                          <div key={permission} className="rounded-2xl bg-muted px-4 py-3 text-sm">
                            {permission}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Shifts */}
        {activeTab === "shifts" && (
          <div className="p-4 md:p-8">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white p-5 md:p-7 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.18),transparent_24%)]" />
              <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs mb-3">
                    <Briefcase className="w-4 h-4" />
                    Лента всех смен
                  </div>
                  <h2 className="text-2xl md:text-4xl mb-2">Смены платформы</h2>
                  <p className="text-sm md:text-base text-white/70 max-w-2xl">
                    Здесь собраны опубликованные смены с быстрым поиском, фильтрацией и переходом в полную карточку.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">1,234</div>
                    <div className="text-xs text-white/70">Всего смен</div>
                    <div className="text-[11px] text-white/55 mt-1">за текущий период</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">786</div>
                    <div className="text-xs text-white/70">Активных</div>
                    <div className="text-[11px] text-white/55 mt-1">идут сейчас</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">448</div>
                    <div className="text-xs text-white/70">Завершено</div>
                    <div className="text-[11px] text-white/55 mt-1">в архиве</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-[28px] p-4 md:p-5 shadow-lg border border-border/60">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-lg">Каталог смен</h3>
                  <p className="text-sm text-muted-foreground">Список всех смен с работодателем, временем и статусом</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Быстрый просмотр карточки</span>
                </div>
              </div>

              <div className="rounded-[24px] bg-gradient-to-r from-muted/60 to-background border border-border/50 p-3 md:p-4 mb-4">
                <div className="flex flex-col lg:flex-row gap-3">
                  <input
                    type="search"
                    value={shiftSearch}
                    onChange={(event) => setShiftSearch(event.target.value)}
                    placeholder="Поиск по названию смены, компании или дате..."
                    className="flex-1 h-12 px-4 bg-background rounded-2xl border border-border/60 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <select
                    value={shiftFilter}
                    onChange={(event) => setShiftFilter(event.target.value)}
                    className="h-12 min-w-[220px] px-4 bg-background rounded-2xl border border-border/60 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {shiftFilters.map((filter) => (
                      <option key={filter}>{filter}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-hidden rounded-[24px] border border-border/60">
                <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_72px] items-center gap-3 bg-muted/50 px-4 py-3 text-[11px] uppercase tracking-wide text-muted-foreground/80 md:px-5">
                  <div>Смена</div>
                  <div>Компания</div>
                  <div>Дата и время</div>
                  <div>Ставка</div>
                  <div>Статус / отклики</div>
                  <div className="text-center">Карточка</div>
                </div>
                <div className="divide-y divide-border/60 bg-background">
                  {filteredShifts.map((shift) => (
                    <div key={shift.id} className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_72px] items-center gap-3 px-4 py-4 md:px-5">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground">{shift.title}</div>
                      </div>
                      <div className="text-sm text-muted-foreground">{shift.company}</div>
                      <div className="text-sm text-muted-foreground">{shift.date}, {shift.time}</div>
                      <div className="text-sm text-foreground">{shift.rate} ₽/час</div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs ${
                          shift.status === "active" ? "bg-green-100 text-green-700" :
                          shift.status === "scheduled" ? "bg-blue-100 text-blue-700" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {shift.status === "active" ? "Активна" : shift.status === "scheduled" ? "Запланирована" : "Завершена"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {"applicants" in shift ? `Откликов: ${shift.applicants}` : `Работало: ${shift.workers}`}
                        </span>
                      </div>
                      <div className="flex justify-center">
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm hover:opacity-90 transition-opacity"
                          aria-label={`Открыть карточку смены ${shift.title}`}
                          onClick={() => {
                            const mappedShift = adminShiftRouteMap[shift.id];

                            if (!mappedShift) {
                              return;
                            }

                            setSelectedEmployerId(mappedShift.employerId);
                            setSelectedEmployerShiftId(mappedShift.shiftId);
                          }}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {selectedEmployer && selectedEmployerDetails && selectedEmployerShift && selectedEmployerShiftContent && (
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 md:left-64">
                <div
                  className="absolute inset-0"
                  onClick={() => {
                    setSelectedEmployerShiftId(null);
                    setSelectedEmployerId(null);
                  }}
                />
                <div className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[32px] border border-border/60 bg-card shadow-2xl">
                  <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border/60 bg-card px-6 py-5">
                    <div>
                      <h4 className="text-2xl">{selectedEmployerShift.title}</h4>
                      <p className="mt-1 text-sm text-muted-foreground">{selectedEmployer.name} • {selectedEmployerShift.location}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEmployerShiftId(null);
                        setSelectedEmployerId(null);
                      }}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                      aria-label="Закрыть окно смены"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid gap-4 p-6 lg:grid-cols-[1.05fr_0.95fr]">
                    <div className="space-y-4">
                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-4 text-2xl">{selectedEmployerShift.title}</div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Дата</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.date}</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Время</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.time}</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Ставка</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.rate} ₽/час</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Статус</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.status === "active" ? "Активная" : selectedEmployerShift.status === "scheduled" ? "Запланированная" : "Завершённая"}</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Мест</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.peopleCount} из {selectedEmployerShift.peopleCount}</div>
                            <div className="mt-1 text-sm text-emerald-600">{selectedEmployerShift.status === "scheduled" ? "Есть отклики" : selectedEmployerShift.peopleLabel}</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Оплата за смену</div>
                            <div className="mt-1 text-3xl text-foreground">{selectedEmployerShift.rate * 8} ₽</div>
                            <div className="mt-1 text-sm text-muted-foreground">из расчёта 8 часов</div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-3 text-lg">Адрес</div>
                        <p className="mb-4 text-sm text-muted-foreground">{selectedEmployerShiftContent.address}</p>
                        <div className="rounded-2xl bg-muted/60 px-4 py-3">
                          <div className="text-sm text-muted-foreground">Точка выхода</div>
                          <div className="mt-1 text-foreground">{selectedEmployerShift.location}</div>
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-3 text-lg">Описание</div>
                        <p className="text-sm leading-relaxed text-muted-foreground">{selectedEmployerShiftContent.description}</p>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-3 text-lg">Требования</div>
                        <div className="space-y-3">
                          {selectedEmployerShiftContent.requirements.map((item) => (
                            <div key={item} className="flex items-start gap-3">
                              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                              </div>
                              <span className="text-sm text-muted-foreground">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-3 text-lg">Форма одежды</div>
                        <p className="text-sm text-muted-foreground">{selectedEmployerShiftContent.dress}</p>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-4 text-lg">Фотографии</div>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                          {selectedEmployerShiftContent.photos.map((photo, index) => (
                            <div key={`${photo}-${index}`} className="overflow-hidden rounded-2xl bg-muted">
                              <img src={photo} alt={`Фото смены ${index + 1}`} className="h-28 w-full object-cover" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-lg">{selectedEmployerShift.peopleLabel}</div>
                          <div className="text-sm text-muted-foreground">Связанные участники по статусу смены</div>
                        </div>
                        <div className="rounded-full bg-muted px-3 py-1.5 text-sm text-foreground">
                          {selectedEmployerShift.peopleCount}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {selectedEmployerShiftUsers.map((user) => (
                          <button
                            key={`${selectedEmployerShift.id}-${user.id}`}
                            type="button"
                            onClick={() => {
                              setSelectedEmployerShiftId(null);
                              setSelectedEmployerId(null);
                              setActiveTab("users");
                              setSelectedUserId(user.id);
                              setActiveUserProfileTab("history");
                            }}
                            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-muted/60 px-4 py-4 text-left transition-colors hover:bg-muted"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 via-white to-blue-100 text-sm font-semibold text-sky-700">
                                {user.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                              </div>
                              <div className="min-w-0">
                                <div className="truncate font-medium text-foreground">{user.name}</div>
                                <div className="mt-1 text-sm text-muted-foreground">{selectedEmployerShift.peopleLabel}</div>
                              </div>
                            </div>
                            <div className="text-sm text-primary">Открыть</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Employers */}
        {activeTab === "companies" && (
          <div className="p-4 md:p-8">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white p-5 md:p-7 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(56,189,248,0.18),transparent_24%)]" />
              <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs mb-3">
                    <Building2 className="w-4 h-4" />
                    База работодателей
                  </div>
                  <h2 className="text-2xl md:text-4xl mb-2">Работодатели платформы</h2>
                  <p className="text-sm md:text-base text-white/70 max-w-2xl">
                    Здесь собраны компании с основными реквизитами, контактами и размером команды.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">487</div>
                    <div className="text-xs text-white/70">Всего работодателей</div>
                    <div className="text-[11px] text-white/55 mt-1">+23 за месяц</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">126</div>
                    <div className="text-xs text-white/70">Новых адресов</div>
                    <div className="text-[11px] text-white/55 mt-1">по всем компаниям</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">2,914</div>
                    <div className="text-xs text-white/70">Сотрудников</div>
                    <div className="text-[11px] text-white/55 mt-1">в активных профилях</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-[28px] p-4 md:p-5 shadow-lg border border-border/60">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-lg">Каталог работодателей</h3>
                  <p className="text-sm text-muted-foreground">Список компаний с ИНН, телефоном, датой регистрации и размером сети</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100">Только работодатели</span>
                </div>
              </div>

              <div className="rounded-[24px] bg-gradient-to-r from-muted/60 to-background border border-border/50 p-3 md:p-4 mb-4">
                <div className="flex flex-col lg:flex-row gap-3">
                  <input
                    type="search"
                    value={employerSearch}
                    onChange={(event) => setEmployerSearch(event.target.value)}
                    placeholder="Поиск по названию, ИНН или номеру телефона..."
                    className="flex-1 h-12 px-4 bg-background rounded-2xl border border-border/60 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <select
                    value={employerFilter}
                    onChange={(event) => setEmployerFilter(event.target.value)}
                    className="h-12 min-w-[220px] px-4 bg-background rounded-2xl border border-border/60 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option>Все</option>
                    <option>1–5 адресов</option>
                    <option>6–10 адресов</option>
                    <option>10+ адресов</option>
                  </select>
                </div>
              </div>

              <div className="overflow-hidden rounded-[24px] border border-border/60">
                <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,0.95fr)_minmax(0,1.15fr)_minmax(0,0.95fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_72px] items-center gap-3 bg-muted/50 px-4 py-3 text-[11px] uppercase tracking-wide text-muted-foreground/80 md:px-5">
                  <div>Лого + название</div>
                  <div>ИНН</div>
                  <div>Номер телефона</div>
                  <div>Дата регистрации</div>
                  <div>Кол-во адресов</div>
                  <div>Кол-во сотрудников</div>
                  <div className="text-center">Профиль</div>
                </div>
                <div className="divide-y divide-border/60 bg-background">
                  {filteredEmployers.map((employer) => (
                    <div key={employer.id} className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,0.95fr)_minmax(0,1.15fr)_minmax(0,0.95fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_72px] items-center gap-3 px-4 py-4 md:px-5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-100 via-orange-50 to-amber-100 text-sm font-semibold text-orange-700 shrink-0">
                          {employer.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">{employer.name}</div>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">{employer.inn}</div>
                      <div className="text-sm text-muted-foreground">{employer.phone}</div>
                      <div className="text-sm text-muted-foreground">{employer.registeredAt}</div>
                      <div className="text-sm text-foreground">{employer.locationsCount}</div>
                      <div className="text-sm text-foreground">{employer.employeesCount}</div>
                      <div className="flex justify-center">
                        <button
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm hover:opacity-90 transition-opacity"
                          aria-label={`Открыть профиль ${employer.name}`}
                          onClick={() => {
                            setSelectedEmployerId(employer.id);
                            setActiveEmployerProfileTab("employees");
                            setSelectedEmployerShiftId(null);
                          }}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredEmployers.length === 0 && (
                    <div className="px-4 py-10 md:px-5 text-center text-sm text-muted-foreground">
                      По выбранным параметрам работодатели не найдены.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {selectedEmployer && selectedEmployerDetails && (
              <div className="fixed inset-y-0 left-0 right-0 z-30 md:left-64">
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setSelectedEmployerId(null)} />
                <div className="absolute inset-0 overflow-y-auto p-4 md:p-6">
                  <div className="min-h-full bg-card rounded-[28px] shadow-2xl border border-border/60 overflow-hidden">
                    <div className="sticky top-0 z-10 flex flex-col gap-4 border-b border-border/60 bg-card px-5 py-5 md:px-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-2xl md:text-3xl">{selectedEmployer.name}</h3>
                          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{selectedEmployerDetails.description}</p>
                          <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted-foreground">
                            <span className="rounded-full bg-muted px-3 py-1">ИНН: {selectedEmployer.inn}</span>
                            <span className="rounded-full bg-muted px-3 py-1">Регистрация: {selectedEmployer.registeredAt}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            className="inline-flex h-11 items-center justify-center rounded-2xl bg-red-600 px-5 text-sm text-white shadow-sm hover:bg-red-700 transition-colors"
                          >
                            Заблокировать работодателя
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEmployerId(null);
                              resetEmployerPanels();
                            }}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                            aria-label="Закрыть профиль работодателя"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 md:p-6 space-y-6">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenedEmployerInnVerification(true);
                          setVerificationComment(selectedEmployerDetails.innStatus.document.comment ?? "");
                        }}
                        className="w-full rounded-3xl border border-border/60 bg-background px-5 py-5 text-left hover:border-primary hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                          <div>
                            <div className="mb-3 text-sm text-muted-foreground">Проверка ИНН</div>
                            <span className={`inline-flex rounded-full px-3 py-1 text-sm ${
                              selectedEmployerDetails.innStatus.variant === "success"
                                ? "bg-emerald-100 text-emerald-700"
                                : selectedEmployerDetails.innStatus.variant === "danger"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}>
                              {selectedEmployerDetails.innStatus.status}
                            </span>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[420px]">
                            <div className="rounded-2xl border border-border/60 bg-muted/40 px-4 py-4">
                              <div className="text-sm text-muted-foreground">Код</div>
                              <div className="mt-1 text-lg font-medium text-foreground">{selectedEmployer.inn}</div>
                            </div>
                            <div className="rounded-2xl border border-border/60 bg-muted/40 px-4 py-4 flex flex-col justify-between">
                              <div>
                                <div className="text-sm text-muted-foreground">Действие</div>
                                <div className="mt-1 text-sm text-foreground">Открыть проверку ИНН</div>
                              </div>
                              <div className="mt-3 text-sm text-primary">Перейти к проверке</div>
                            </div>
                          </div>
                        </div>
                      </button>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <h4 className="text-lg">Список созданных точек</h4>
                          <span className="text-sm text-muted-foreground">{selectedEmployerDetails.locations.length} шт.</span>
                        </div>
                        <div className="space-y-3">
                          {selectedEmployerDetails.locations.map((location) => (
                            <div key={location.id} className="rounded-2xl bg-muted/60 px-4 py-4">
                              <div className="font-medium text-foreground">{location.name}</div>
                              <div className="mt-1 text-sm text-muted-foreground">{location.address}</div>
                              <div className="mt-2 text-sm text-muted-foreground">{location.contact}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="overflow-hidden rounded-3xl border border-border/60 bg-background">
                        <div className="border-b border-border/60 px-5 pt-5">
                          <div className="flex flex-wrap gap-2 pb-4">
                            {employerProfileTabs.map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveEmployerProfileTab(tab.id)}
                                className={`rounded-2xl px-4 py-2 text-sm transition-colors ${
                                  activeEmployerProfileTab === tab.id
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="p-5">
                          {activeEmployerProfileTab === "employees" && (
                            <div className="space-y-3">
                              {selectedEmployerDetails.employees.map((employee) => (
                                <div key={employee.id} className="flex flex-col gap-3 rounded-2xl bg-muted/60 px-4 py-4 md:flex-row md:items-center md:justify-between">
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 via-white to-blue-100 text-sm font-semibold text-sky-700 shrink-0">
                                      {employee.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                                    </div>
                                    <div className="min-w-0">
                                      <div className="font-medium text-foreground">{employee.name}</div>
                                      <div className="text-sm text-muted-foreground">{employee.phone}</div>
                                    </div>
                                  </div>
                                  <div className="text-sm text-foreground rounded-full bg-background px-3 py-1.5 border border-border/60 self-start md:self-auto">
                                    {employee.role}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {activeEmployerProfileTab === "reviews" && (
                            <div className="space-y-3">
                              {selectedEmployerDetails.reviews.map((item) => (
                                <div key={item.id} className="rounded-2xl bg-muted/60 px-4 py-4">
                                  <div className="mb-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                    <div className="font-medium text-foreground">{item.author}</div>
                                    <div className="text-sm text-amber-600">★ {item.rating}</div>
                                  </div>
                                  <div className="mb-1 text-sm text-foreground">{item.text}</div>
                                  <div className="text-sm text-muted-foreground">{item.date}</div>
                                </div>
                              ))}
                            </div>
                          )}

                          {activeEmployerProfileTab === "shifts" && (
                            <div className="space-y-3">
                              {selectedEmployerDetails.shifts.map((shift) => (
                                <button
                                  key={shift.id}
                                  type="button"
                                  onClick={() => setSelectedEmployerShiftId(shift.id)}
                                  className="w-full rounded-2xl bg-muted/60 px-4 py-4 text-left transition-colors hover:bg-muted"
                                >
                                  <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                    <div>
                                      <div className="font-medium text-foreground">{shift.title}</div>
                                      <div className="mt-1 text-sm text-muted-foreground">{shift.location}</div>
                                    </div>
                                    <div className="rounded-full border border-border/60 bg-background px-3 py-1.5 text-sm text-foreground self-start">
                                      {shift.peopleLabel}: {shift.peopleCount}
                                    </div>
                                  </div>

                                  <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                                    <div>{shift.date} • {shift.time}</div>
                                    <div>{shift.rate} ₽/час</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedEmployer && selectedEmployerDetails && openedEmployerInnVerificationData && (
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 md:left-64">
                <div className="absolute inset-0" onClick={() => { setOpenedEmployerInnVerification(false); setVerificationComment(""); }} />
                <div className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[32px] bg-card shadow-2xl border border-border/60">
                  <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border/60 bg-card px-6 py-5">
                    <div>
                      <h4 className="text-2xl">{openedEmployerInnVerificationData.document.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{openedEmployerInnVerificationData.document.submittedAt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenedEmployerInnVerification(false);
                        setVerificationComment("");
                      }}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                      aria-label="Закрыть окно проверки ИНН"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 p-6 xl:grid-cols-[0.95fr_1.05fr]">
                    <div className="rounded-3xl border border-dashed border-border/70 bg-muted/30 p-5">
                      <div className="text-sm text-muted-foreground mb-2">Проверяемый код</div>
                      <div className="rounded-2xl bg-card px-4 py-4 border border-border/60">
                        <div className="text-sm text-muted-foreground">ИНН компании</div>
                        <div className="mt-3 text-3xl font-semibold tracking-[0.2em] text-foreground">{openedEmployerInnVerificationData.document.fileName}</div>
                        <div className="mt-3 text-sm text-muted-foreground">{openedEmployerInnVerificationData.document.preview}</div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-border/60 bg-card p-5 space-y-4">
                      <div>
                        <div className="text-sm text-muted-foreground mb-2">Статус проверки</div>
                        <span className={`inline-flex rounded-full px-3 py-1 text-sm ${
                          openedEmployerInnVerificationData.document.status === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : openedEmployerInnVerificationData.document.status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}>
                          {openedEmployerInnVerificationData.document.status === "approved"
                            ? "Подтверждено"
                            : openedEmployerInnVerificationData.document.status === "rejected"
                              ? "Отклонено"
                              : "Ожидает проверки"}
                        </span>
                      </div>

                      <div>
                        <label className="text-sm text-muted-foreground">Комментарий при отклонении</label>
                        <textarea
                          value={verificationComment}
                          onChange={(event) => setVerificationComment(event.target.value)}
                          placeholder="Например: код ИНН не совпадает с регистрационными данными компании"
                          className="mt-2 min-h-32 w-full rounded-2xl border border-border/60 bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-3 text-sm text-white hover:bg-green-700 transition-colors">
                          <CheckCircle className="w-4 h-4" />
                          Подтвердить
                        </button>
                        <button className="inline-flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 hover:bg-red-100 transition-colors">
                          <XCircle className="w-4 h-4" />
                          Отклонить
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedEmployer && selectedEmployerDetails && selectedEmployerShift && selectedEmployerShiftContent && (
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 md:left-64">
                <div className="absolute inset-0" onClick={() => setSelectedEmployerShiftId(null)} />
                <div className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[32px] border border-border/60 bg-card shadow-2xl">
                  <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border/60 bg-card px-6 py-5">
                    <div>
                      <h4 className="text-2xl">{selectedEmployerShift.title}</h4>
                      <p className="mt-1 text-sm text-muted-foreground">{selectedEmployerShift.location}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEmployerShiftId(null)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                      aria-label="Закрыть окно смены"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid gap-4 p-6 lg:grid-cols-[1.05fr_0.95fr]">
                    <div className="space-y-4">
                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-4 text-2xl">{selectedEmployerShift.title}</div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Дата</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.date}</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Время</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.time}</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Ставка</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.rate} ₽/час</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Статус</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.status === "active" ? "Активная" : selectedEmployerShift.status === "scheduled" ? "Запланированная" : "Завершённая"}</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Мест</div>
                            <div className="mt-1 text-foreground">{selectedEmployerShift.peopleCount} из {selectedEmployerShift.peopleCount}</div>
                            <div className="mt-1 text-sm text-emerald-600">{selectedEmployerShift.status === "scheduled" ? "Есть отклики" : selectedEmployerShift.peopleLabel}</div>
                          </div>
                          <div className="rounded-2xl bg-muted/60 px-4 py-4">
                            <div className="text-sm text-muted-foreground">Ставка</div>
                            <div className="mt-1 text-3xl text-foreground">{selectedEmployerShift.rate} ₽/час</div>
                            <div className="mt-1 text-sm text-muted-foreground">≈ {selectedEmployerShift.rate * 8} ₽ за смену</div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-3 text-lg">Адрес</div>
                        <p className="mb-4 text-sm text-muted-foreground">{selectedEmployerShiftContent.address}</p>
                        <div className="rounded-2xl bg-muted/60 px-4 py-3">
                          <div className="text-sm text-muted-foreground">Расстояние</div>
                          <div className="mt-1 text-foreground">0.5 км • ~6 минут пешком</div>
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-3 text-lg">Описание</div>
                        <p className="text-sm leading-relaxed text-muted-foreground">{selectedEmployerShiftContent.description}</p>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-3 text-lg">Требования</div>
                        <div className="space-y-3">
                          {selectedEmployerShiftContent.requirements.map((item) => (
                            <div key={item} className="flex items-start gap-3">
                              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                              </div>
                              <span className="text-sm text-muted-foreground">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-3 text-lg">Форма одежды</div>
                        <p className="text-sm text-muted-foreground">{selectedEmployerShiftContent.dress}</p>
                      </div>

                      <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                        <div className="mb-4 text-lg">Фотографии</div>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                          {selectedEmployerShiftContent.photos.map((photo, index) => (
                            <div key={`${photo}-${index}`} className="overflow-hidden rounded-2xl bg-muted">
                              <img src={photo} alt={`Фото смены ${index + 1}`} className="h-28 w-full object-cover" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-border/60 bg-background px-5 py-5">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-lg">{selectedEmployerShift.peopleLabel}</div>
                          <div className="text-sm text-muted-foreground">Связанные участники по статусу смены</div>
                        </div>
                        <div className="rounded-full bg-muted px-3 py-1.5 text-sm text-foreground">
                          {selectedEmployerShift.peopleCount}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {selectedEmployerShiftUsers.map((user) => (
                          <button
                            key={`${selectedEmployerShift.id}-${user.id}`}
                            type="button"
                            onClick={() => {
                              setSelectedEmployerShiftId(null);
                              setSelectedEmployerId(null);
                              setActiveTab("users");
                              setSelectedUserId(user.id);
                              setActiveUserProfileTab("history");
                            }}
                            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-muted/60 px-4 py-4 text-left transition-colors hover:bg-muted"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 via-white to-blue-100 text-sm font-semibold text-sky-700">
                                {user.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                              </div>
                              <div className="min-w-0">
                                <div className="truncate font-medium text-foreground">{user.name}</div>
                                <div className="mt-1 text-sm text-muted-foreground">{selectedEmployerShift.peopleLabel}</div>
                              </div>
                            </div>
                            <div className="text-sm text-primary">Открыть</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Complaints */}
        {activeTab === "complaints" && (
          <div className="p-4 md:p-8">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white p-5 md:p-7 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(239,68,68,0.18),transparent_24%)]" />
              <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs mb-3">
                    <AlertCircle className="w-4 h-4" />
                    Контроль обращений
                  </div>
                  <h2 className="text-2xl md:text-4xl mb-2">Жалобы и нарушения</h2>
                  <p className="text-sm md:text-base text-white/70 max-w-2xl">
                    Проверяйте обращения, подтверждайте нарушения и отслеживайте спорные ситуации по платформе.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{recentComplaints.length}</div>
                    <div className="text-xs text-white/70">Всего жалоб</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{recentComplaints.filter((item) => item.status === "pending").length}</div>
                    <div className="text-xs text-white/70">Ожидают</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{recentComplaints.filter((item) => item.status === "reviewing").length}</div>
                    <div className="text-xs text-white/70">На проверке</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-[24px] bg-gradient-to-r from-muted/60 to-background border border-border/50 p-3 md:p-4 mb-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <input
                  type="search"
                  value={complaintSearch}
                  onChange={(event) => setComplaintSearch(event.target.value)}
                  placeholder="Поиск по жалобе, отправителю, получателю или комментарию..."
                  className="flex-1 h-12 px-4 bg-background rounded-2xl border border-border/60 focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <select
                  value={complaintFilter}
                  onChange={(event) => setComplaintFilter(event.target.value)}
                  className="h-12 min-w-[220px] px-4 bg-background rounded-2xl border border-border/60 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>Все</option>
                  <option>Ожидают</option>
                  <option>На рассмотрении</option>
                  <option>Закрыты</option>
                </select>
              </div>
            </div>
            <div className="bg-card rounded-3xl p-4 shadow-lg space-y-4">
              {filteredComplaints.map((c) => {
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
                    {c.comment && (
                      <div className="mb-3 rounded-2xl border border-border bg-background px-4 py-3">
                        <div className="mb-1 text-sm text-muted-foreground">Комментарий</div>
                        <div className="text-sm text-foreground">{c.comment}</div>
                      </div>
                    )}
                    {c.photos && c.photos.length > 0 && (
                      <div className="mb-3">
                        <div className="mb-2 text-sm text-muted-foreground">Прикрепленные фото</div>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                          {c.photos.map((photo, index) => (
                            <button
                              key={`${c.id}-${index}`}
                              type="button"
                              onClick={() => setSelectedComplaintPhoto(photo)}
                              className="overflow-hidden rounded-2xl border border-border bg-muted transition-opacity hover:opacity-90"
                            >
                              <img src={photo} alt={`Фото к жалобе ${index + 1}`} className="h-24 w-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        Подтвердить нарушение
                      </button>
                      <button className="px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm flex items-center gap-1">
                        <XCircle className="w-4 h-4" />
                        Отклонить
                      </button>
                    </div>
                  </div>
                );
              })}
              {filteredComplaints.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  По вашему запросу жалоб не найдено.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reviews moderation */}
        {activeTab === "reviews" && (
          <div className="p-4 md:p-8">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white p-5 md:p-7 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(250,204,21,0.18),transparent_24%)]" />
              <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs mb-3">
                    <Star className="w-4 h-4" />
                    Контроль качества отзывов
                  </div>
                  <h2 className="text-2xl md:text-4xl mb-2">Модерация отзывов</h2>
                  <p className="text-sm md:text-base text-white/70 max-w-2xl">
                    Отслеживайте спорные оценки, подозрительные комментарии и поддерживайте качество обратной связи.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{reviews.length}</div>
                    <div className="text-xs text-white/70">Всего отзывов</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{reviews.filter((item) => item.status === "flagged").length}</div>
                    <div className="text-xs text-white/70">С жалобой</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[110px]">
                    <div className="text-2xl">{reviews.filter((item) => item.status === "suspicious").length}</div>
                    <div className="text-xs text-white/70">Подозрительные</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-[24px] bg-gradient-to-r from-muted/60 to-background border border-border/50 p-3 md:p-4 mb-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <input
                  type="search"
                  value={reviewSearch}
                  onChange={(event) => setReviewSearch(event.target.value)}
                  placeholder="Поиск по автору, компании или тексту отзыва..."
                  className="flex-1 h-12 px-4 bg-background rounded-2xl border border-border/60 focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <select
                  value={reviewFilter}
                  onChange={(event) => setReviewFilter(event.target.value)}
                  className="h-12 min-w-[220px] px-4 bg-background rounded-2xl border border-border/60 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>Все</option>
                  <option>Одобренные</option>
                  <option>С жалобой</option>
                  <option>Подозрительные</option>
                </select>
              </div>
            </div>
            <div className="bg-card rounded-3xl p-4 shadow-lg space-y-4">
              {filteredReviews.map((r) => (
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
              {filteredReviews.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  По вашему запросу отзывов не найдено.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "library" && (
          <div className="p-4 md:p-8">
            <div className="mb-6 rounded-[28px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white p-5 md:p-7 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.18),transparent_24%)]" />
              <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs mb-3">
                    <CalendarDays className="w-4 h-4" />
                    Централизованное управление справочниками
                  </div>
                  <h2 className="text-2xl md:text-4xl mb-2">Библиотека</h2>
                  <p className="text-sm md:text-base text-white/70 max-w-2xl">
                    Управляйте списками значений, которые используются в поиске смен, резюме и при создании жалоб.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[140px]">
                    <div className="text-2xl">{professions.length}</div>
                    <div className="text-xs text-white/70">Профессий</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[140px]">
                    <div className="text-2xl">{complaintTypesLibrary.length}</div>
                    <div className="text-xs text-white/70">Типов жалоб</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 min-w-[140px]">
                    <div className="text-2xl">{achievementsLibrary.length}</div>
                    <div className="text-xs text-white/70">Достижений</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              {[
                { id: "professions", label: "Профессии" },
                { id: "complaintTypes", label: "Типы жалоб" },
                { id: "achievements", label: "Достижения" },
              ].map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setLibrarySection(section.id as LibrarySection)}
                  className={`rounded-2xl px-4 py-2 text-sm transition-all ${
                    librarySection === section.id
                      ? "bg-primary text-primary-foreground shadow-lg"
                      : "bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {section.label}
                </button>
              ))}
            </div>

            {librarySection === "professions" && (
              <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
                <div className="rounded-3xl bg-card p-4 md:p-6 shadow-lg">
                  <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="text-xl">Справочник профессий</h3>
                      <p className="text-sm text-muted-foreground">Эти значения будут доступны пользователю при поиске смены и заполнении резюме.</p>
                    </div>
                    <div className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                      Активных: <span className="font-medium text-foreground">{professions.filter((item) => item.status === "active").length}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <input
                      type="search"
                      value={professionSearch}
                      onChange={(event) => setProfessionSearch(event.target.value)}
                      placeholder="Найти профессию по названию..."
                      className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-3">
                    {filteredProfessions.map((profession) => (
                      <div key={profession.id} className="rounded-2xl border border-border bg-background p-4">
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div>
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <h4 className="font-medium">{profession.name}</h4>
                              <span className={`rounded-full px-2 py-0.5 text-xs ${profession.status === "active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                                {profession.status === "active" ? "Активна" : "Черновик"}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setProfessions((current) => current.map((item) => item.id === profession.id ? { ...item, status: item.status === "active" ? "draft" : "active" } : item))}
                              className="rounded-xl bg-muted px-3 py-2 text-sm text-foreground hover:bg-muted/80"
                            >
                              {profession.status === "active" ? "Скрыть" : "Опубликовать"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setProfessions((current) => current.filter((item) => item.id !== profession.id))}
                              className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100"
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {filteredProfessions.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                        По вашему запросу профессии не найдены.
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-3xl bg-card p-4 md:p-6 shadow-lg">
                  <h3 className="mb-1 text-xl">Добавить профессию</h3>
                  <p className="mb-4 text-sm text-muted-foreground">Новая профессия сразу попадёт в библиотеку для поиска смен и резюме.</p>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={professionForm.name}
                      onChange={(event) => setProfessionForm((current) => ({ ...current, name: event.target.value }))}
                      placeholder="Название профессии"
                      className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!professionForm.name.trim()) return;
                        setProfessions((current) => [
                          {
                            id: Date.now(),
                            name: professionForm.name.trim(),
                            status: "active",
                          },
                          ...current,
                        ]);
                        setProfessionForm({ name: "" });
                      }}
                      className="h-12 w-full rounded-2xl bg-primary px-4 text-sm text-primary-foreground shadow-lg transition hover:opacity-90"
                    >
                      Добавить профессию
                    </button>
                  </div>
                </div>
              </div>
            )}

            {librarySection === "complaintTypes" && (
              <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
                <div className="rounded-3xl bg-card p-4 md:p-6 shadow-lg">
                  <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="text-xl">Справочник типов жалоб</h3>
                      <p className="text-sm text-muted-foreground">Эти варианты будут доступны пользователям и работодателям при отправке жалоб.</p>
                    </div>
                    <div className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                      Активных: <span className="font-medium text-foreground">{complaintTypesLibrary.filter((item) => item.status === "active").length}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <input
                      type="search"
                      value={complaintTypeSearch}
                      onChange={(event) => setComplaintTypeSearch(event.target.value)}
                      placeholder="Найти тип жалобы по названию или роли..."
                      className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-3">
                    {filteredComplaintTypesLibrary.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-border bg-background p-4">
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div>
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <h4 className="font-medium">{item.name}</h4>
                              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{item.audience}</span>
                              <span className={`rounded-full px-2 py-0.5 text-xs ${item.status === "active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                                {item.status === "active" ? "Активен" : "Черновик"}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">Будет доступен: {item.audience}</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setComplaintTypesLibrary((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: entry.status === "active" ? "draft" : "active" } : entry))}
                              className="rounded-xl bg-muted px-3 py-2 text-sm text-foreground hover:bg-muted/80"
                            >
                              {item.status === "active" ? "Скрыть" : "Опубликовать"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setComplaintTypesLibrary((current) => current.filter((entry) => entry.id !== item.id))}
                              className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100"
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {filteredComplaintTypesLibrary.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                        По вашему запросу типы жалоб не найдены.
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-3xl bg-card p-4 md:p-6 shadow-lg">
                  <h3 className="mb-1 text-xl">Добавить тип жалобы</h3>
                  <p className="mb-4 text-sm text-muted-foreground">Создайте новый вариант для формы жалоб и задайте его приоритет.</p>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={complaintTypeForm.name}
                      onChange={(event) => setComplaintTypeForm((current) => ({ ...current, name: event.target.value }))}
                      placeholder="Название типа жалобы"
                      className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <select
                      value={complaintTypeForm.audience}
                      onChange={(event) => setComplaintTypeForm((current) => ({ ...current, audience: event.target.value }))}
                      className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option>Обе стороны</option>
                      <option>Работник → работодатель</option>
                      <option>Работодатель → работник</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!complaintTypeForm.name.trim()) return;
                        setComplaintTypesLibrary((current) => [
                          {
                            id: Date.now(),
                            name: complaintTypeForm.name.trim(),
                            audience: complaintTypeForm.audience,
                            status: "active",
                          },
                          ...current,
                        ]);
                        setComplaintTypeForm({ name: "", audience: "Обе стороны" });
                      }}
                      className="h-12 w-full rounded-2xl bg-primary px-4 text-sm text-primary-foreground shadow-lg transition hover:opacity-90"
                    >
                      Добавить тип жалобы
                    </button>
                  </div>
                </div>
              </div>
            )}

            {librarySection === "achievements" && (
              <div className="grid gap-4">
                <div className="rounded-3xl bg-card p-4 md:p-6 shadow-lg">
                  <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="text-xl">Список достижений работников</h3>
                      <p className="text-sm text-muted-foreground">Здесь хранятся достижения, которые могут получать работники, и их иллюстрации.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <div className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                        Активных: <span className="font-medium text-foreground">{achievementsLibrary.filter((item) => item.status === "active").length}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAchievementForm({ id: null, title: "", description: "", illustration: "", trigger: "", status: "active" });
                          setIsAchievementModalOpen(true);
                        }}
                        className="rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground shadow-lg transition hover:opacity-90"
                      >
                        Создать достижение
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <input
                      type="search"
                      value={achievementSearch}
                      onChange={(event) => setAchievementSearch(event.target.value)}
                      placeholder="Найти достижение по названию, описанию или условию..."
                      className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-3">
                    {filteredAchievementsLibrary.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-border bg-background p-4">
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div className="flex gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 p-3 shadow-sm">
                              <img
                                src={item.illustration || "/achievements/placeholder.svg"}
                                alt={item.title}
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div>
                              <div className="mb-1 flex flex-wrap items-center gap-2">
                                <h4 className="font-medium">{item.title}</h4>
                                <span className={`rounded-full px-2 py-0.5 text-xs ${item.status === "active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                                  {item.status === "active" ? "Активно" : "Черновик"}
                                </span>
                              </div>
                              <p className="mb-2 text-sm text-muted-foreground">{item.description}</p>
                              <div className="text-xs text-foreground/80">Условие: {item.trigger}</div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setAchievementForm({
                                  id: item.id,
                                  title: item.title,
                                  description: item.description,
                                  illustration: item.illustration,
                                  trigger: item.trigger,
                                  status: item.status,
                                });
                                setIsAchievementModalOpen(true);
                              }}
                              className="rounded-xl bg-primary/10 px-3 py-2 text-sm text-primary hover:bg-primary/15"
                            >
                              Редактировать
                            </button>
                            <button
                              type="button"
                              onClick={() => setAchievementsLibrary((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: entry.status === "active" ? "draft" : "active" } : entry))}
                              className="rounded-xl bg-muted px-3 py-2 text-sm text-foreground hover:bg-muted/80"
                            >
                              {item.status === "active" ? "Скрыть" : "Опубликовать"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setAchievementsLibrary((current) => current.filter((entry) => entry.id !== item.id))}
                              className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100"
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {filteredAchievementsLibrary.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                        По вашему запросу достижения не найдены.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <Dialog open={isAchievementModalOpen} onOpenChange={setIsAchievementModalOpen}>
          <DialogContent className="max-w-2xl rounded-3xl border-0 p-0 overflow-hidden">
            <div className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] p-6 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl">
                  {achievementForm.id ? "Редактировать достижение" : "Создать достижение"}
                </DialogTitle>
                <DialogDescription className="text-white/70">
                  Заполните карточку, иллюстрацию и настройте основу логики получения достижения через конструктор условий.
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="max-h-[75vh] space-y-4 overflow-y-auto p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Название</label>
                  <input
                    type="text"
                    value={achievementForm.title}
                    onChange={(event) => setAchievementForm((current) => ({ ...current, title: event.target.value }))}
                    placeholder="Название достижения"
                    className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Описание</label>
                  <textarea
                    value={achievementForm.description}
                    onChange={(event) => setAchievementForm((current) => ({ ...current, description: event.target.value }))}
                    placeholder="Краткое описание достижения"
                    rows={4}
                    className="w-full rounded-2xl border border-border/60 bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Статус</label>
                  <select
                    value={achievementForm.status}
                    onChange={(event) => setAchievementForm((current) => ({ ...current, status: event.target.value }))}
                    className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="active">Активно</option>
                    <option value="draft">Черновик</option>
                  </select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Условие получения</label>
                  <input
                    type="text"
                    value={achievementForm.trigger}
                    onChange={(event) => setAchievementForm((current) => ({ ...current, trigger: event.target.value }))}
                    placeholder="Например: 20 завершенных смен"
                    className="h-12 w-full rounded-2xl border border-border/60 bg-background px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="rounded-3xl border border-border bg-muted/30 p-4 md:col-span-2">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">Конструктор условий</div>
                      <div className="text-xs text-muted-foreground">Основа для будущей настройки логики без изменения кода</div>
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">MVP</span>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <select className="h-11 rounded-2xl border border-border/60 bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>Количество смен</option>
                      <option>Средний рейтинг</option>
                      <option>Отзывы 5★</option>
                      <option>Отсутствие жалоб</option>
                    </select>
                    <select className="h-11 rounded-2xl border border-border/60 bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>≥</option>
                      <option>=</option>
                      <option>≤</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Значение"
                      className="h-11 rounded-2xl border border-border/60 bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary md:col-span-2"
                    />
                  </div>
                  <div className="mt-3 rounded-2xl bg-background px-4 py-3 text-sm text-muted-foreground">
                    Рекомендуемый подход: хранить достижения как набор правил в базе, а движок проверок выполнять на сервере по шаблонам условий.
                  </div>
                </div>

                <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-4 md:col-span-2">
                  <div className="mb-3 text-xs uppercase tracking-wide text-muted-foreground">Предпросмотр иллюстрации</div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-3xl border border-border bg-white p-4 text-center shadow-sm">
                      <div className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">Светлая тема</div>
                      <div className="flex justify-center">
                        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10 p-4">
                          <img
                            src={achievementForm.illustration || "/achievements/placeholder.svg"}
                            alt="Предпросмотр иллюстрации для светлой темы"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-3xl border border-slate-700 bg-slate-950 p-4 text-center shadow-sm">
                      <div className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">Тёмная тема</div>
                      <div className="flex justify-center">
                        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 p-4">
                          <img
                            src={achievementForm.illustration || "/achievements/placeholder.svg"}
                            alt="Предпросмотр иллюстрации для тёмной темы"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Иллюстрация</label>
                  <input
                    type="file"
                    accept=".svg,image/svg+xml"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      setAchievementForm((current) => ({ ...current, illustration: file ? file.name : current.illustration }));
                    }}
                    className="flex h-12 w-full cursor-pointer rounded-2xl border border-border/60 bg-background px-4 py-3 text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <p className="text-xs text-muted-foreground">Загрузите векторный файл SVG для иллюстрации достижения.</p>
                </div>
              </div>
            </div>

            <DialogFooter className="border-t px-6 py-4">
              <button
                type="button"
                onClick={() => setIsAchievementModalOpen(false)}
                className="h-11 rounded-2xl border border-border px-4 text-sm text-foreground"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!achievementForm.title.trim() || !achievementForm.description.trim()) return;

                  if (achievementForm.id) {
                    setAchievementsLibrary((current) => current.map((item) => item.id === achievementForm.id ? {
                      ...item,
                      title: achievementForm.title.trim(),
                      description: achievementForm.description.trim(),
                      illustration: achievementForm.illustration.trim(),
                      trigger: achievementForm.trigger.trim() || "Условие будет задано позже",
                      status: achievementForm.status,
                    } : item));
                  } else {
                    setAchievementsLibrary((current) => [
                      {
                        id: Date.now(),
                        title: achievementForm.title.trim(),
                        description: achievementForm.description.trim(),
                        illustration: achievementForm.illustration.trim(),
                        trigger: achievementForm.trigger.trim() || "Условие будет задано позже",
                        status: achievementForm.status,
                      },
                      ...current,
                    ]);
                  }

                  setAchievementForm({ id: null, title: "", description: "", illustration: "", trigger: "", status: "active" });
                  setIsAchievementModalOpen(false);
                }}
                className="h-11 rounded-2xl bg-primary px-4 text-sm text-primary-foreground shadow-lg transition hover:opacity-90"
              >
                {achievementForm.id ? "Сохранить изменения" : "Создать достижение"}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {selectedComplaintPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setSelectedComplaintPhoto(null)}>
            <button
              type="button"
              onClick={() => setSelectedComplaintPhoto(null)}
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white hover:bg-white/20"
              aria-label="Закрыть фото"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedComplaintPhoto}
              alt="Фото жалобы"
              className="max-h-[90vh] max-w-full rounded-3xl object-contain shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            />
          </div>
        )}
      </div>
    </div>
  );
}
