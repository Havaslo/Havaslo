export type ResumeVisibilityStatus = "Основное" | "Черновик";

export type ResumeItem = {
  id: number;
  title: string;
  updatedAt: string;
  status: ResumeVisibilityStatus;
  role: string;
  about: string;
  skills: string[];
  experience: string;
  area: string;
  permissions: string[];
};

export const initialResumes: ResumeItem[] = [
  {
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
  {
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
];

const STORAGE_KEY = "gigo-resumes";

export function loadResumes(): ResumeItem[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return initialResumes;
  }

  try {
    const parsed = JSON.parse(stored) as ResumeItem[];
    return parsed.length > 0 ? parsed : initialResumes;
  } catch {
    return initialResumes;
  }
}

export function saveResumes(resumes: ResumeItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
}

export function upsertResume(resume: ResumeItem) {
  const current = loadResumes();
  const exists = current.some((item) => item.id === resume.id);
  const next = exists
    ? current.map((item) => (item.id === resume.id ? resume : item))
    : [resume, ...current];

  saveResumes(next);
  return next;
}

export function getResumeById(id: number) {
  return loadResumes().find((resume) => resume.id === id) ?? null;
}