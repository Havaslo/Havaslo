import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Calendar, Clock, MapPin, Users, DollarSign, FileText,
  Shirt, Sparkles, Zap, AlertCircle, ChevronDown, ChevronUp
} from "lucide-react";

const categories = ["Бариста", "Официант", "Повар", "Курьер", "Склад", "Мероприятия"];

const marketRates: Record<string, { min: number; max: number }> = {
  Бариста: { min: 420, max: 500 },
  Официант: { min: 450, max: 550 },
  Повар: { min: 600, max: 900 },
  Курьер: { min: 380, max: 480 },
  Склад: { min: 350, max: 450 },
  Мероприятия: { min: 500, max: 700 },
};

const aiSuggestions: Record<string, { description: string; requirements: string; dress: string; rate: string }> = {
  Бариста: {
    description: "Приготовление кофе и напитков, обслуживание гостей за стойкой, поддержание порядка на рабочем месте.",
    requirements: "Опыт работы на кофемашине от 6 месяцев, знание базовых рецептур, коммуникабельность.",
    dress: "Чёрный фартук, удобная обувь с закрытым носком",
    rate: "470",
  },
  Официант: {
    description: "Обслуживание гостей в зале, приём и выдача заказов, контроль качества блюд.",
    requirements: "Опыт обслуживания от 1 года, знание меню, стрессоустойчивость.",
    dress: "Чёрные брюки, белая рубашка",
    rate: "500",
  },
  Повар: {
    description: "Приготовление блюд по меню, соблюдение рецептур и санитарных норм, работа на горячей станции.",
    requirements: "Опыт от 2 лет, медкнижка обязательна, знание технологических карт.",
    dress: "Белый китель, колпак, фартук",
    rate: "750",
  },
  Курьер: {
    description: "Доставка заказов по указанным адресам, работа с приложением, соблюдение сроков.",
    requirements: "Смартфон, велосипед или самокат (либо пешком), ответственность.",
    dress: "Удобная одежда, термосумка (предоставляется)",
    rate: "430",
  },
  Склад: {
    description: "Сортировка и комплектация заказов, работа со сканером штрихкодов, погрузо-разгрузочные работы.",
    requirements: "Физическая выносливость, внимательность, опыт на складе приветствуется.",
    dress: "Удобная одежда, закрытая обувь",
    rate: "400",
  },
  Мероприятия: {
    description: "Обслуживание гостей на мероприятии, помощь в организации, работа на выездной точке.",
    requirements: "Коммуникабельность, презентабельный внешний вид, стрессоустойчивость.",
    dress: "Согласно дресс-коду мероприятия",
    rate: "600",
  },
};

function parseQuickInput(text: string): Partial<{
  title: string; category: string; date: string; startTime: string; endTime: string; address: string; rate: string;
}> {
  const result: Record<string, string> = {};
  for (const cat of categories) {
    if (text.toLowerCase().includes(cat.toLowerCase())) {
      result.title = cat;
      result.category = cat;
      break;
    }
  }
  const timeMatch = text.match(/(\d{1,2}):(\d{2})\s*[-–до]+\s*(\d{1,2}):(\d{2})/);
  if (timeMatch) {
    result.startTime = `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`;
    result.endTime = `${timeMatch[3].padStart(2, "0")}:${timeMatch[4]}`;
  }
  const rateMatch = text.match(/(\d{3,4})\s*₽/);
  if (rateMatch) result.rate = rateMatch[1];
  if (/завтра/i.test(text)) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    result.date = tomorrow.toISOString().split("T")[0];
  } else if (/сегодня/i.test(text)) {
    result.date = new Date().toISOString().split("T")[0];
  }
  const addrMatch = text.match(/[А-Яа-яёЁ][а-яё]+(?:\s+[А-Яа-яёЁ][а-яё]+)*/);
  if (addrMatch && !categories.some(c => c.toLowerCase() === addrMatch[0].toLowerCase())) {
    result.address = addrMatch[0];
  }
  return result;
}

export function CreateShiftScreen() {
  document.title = "GIGO - Create Shift";

  const [mode, setMode] = useState<"quick" | "full">("quick");
  const [quickText, setQuickText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiApplied, setAiApplied] = useState(false);
  const [formData, setFormData] = useState({
    title: "", category: "", date: "", startTime: "", endTime: "",
    address: "", spots: 1, rate: "", description: "", requirements: "", dress: "",
  });

  const navigate = useNavigate();

  const marketRate = formData.category ? marketRates[formData.category] : null;
  const rateNum = parseInt(formData.rate);
  const rateWarning = marketRate && !isNaN(rateNum) && rateNum < marketRate.min;

  const handleQuickFill = () => {
    if (!quickText.trim()) return;
    const parsed = parseQuickInput(quickText);
    setFormData(prev => ({ ...prev, ...parsed }));
    setMode("full");
  };

  const handleAiFill = () => {
    if (!formData.category) return;
    setAiLoading(true);
    setTimeout(() => {
      const s = aiSuggestions[formData.category];
      if (s) {
        setFormData(prev => ({
          ...prev,
          description: s.description,
          requirements: s.requirements,
          dress: s.dress,
          rate: prev.rate || s.rate,
          title: prev.title || formData.category,
        }));
      }
      setAiLoading(false);
      setAiApplied(true);
    }, 1200);
  };

  const updateField = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/employer/manage-shifts");
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="bg-white px-6 pt-12 pb-6 sticky top-0 z-10 border-b border-border">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl">Создать смену</h1>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={() => setMode("quick")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all ${mode === "quick" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
          >
            <Zap className="w-4 h-4" />
            Быстрое создание
          </button>
          <button
            type="button"
            onClick={() => setMode("full")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all ${mode === "full" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
          >
            <FileText className="w-4 h-4" />
            Полная форма
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-6">

          {/* Quick creation mode */}
          {mode === "quick" && (
            <div className="bg-gradient-to-br from-primary/10 to-orange-50 rounded-3xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-5 h-5 text-primary" />
                <h3 className="font-medium">Опишите смену одной строкой</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Например: "Нужен бариста завтра с 8:00 до 20:00, Патриаршие, 500 ₽"
              </p>
              <textarea
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Нужен повар сегодня с 14:00 до 22:00, Тверская, 700 ₽..."
                className="w-full h-20 p-4 bg-white border-2 border-border rounded-2xl resize-none focus:outline-none focus:border-primary text-sm"
              />
              <button
                type="button"
                onClick={handleQuickFill}
                className="mt-3 w-full h-12 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Автозаполнить форму
              </button>
            </div>
          )}

          {/* Full form */}
          {mode === "full" && (
            <>
              {/* AI button */}
              <div className={`rounded-2xl p-4 border-2 ${aiApplied ? "border-green-300 bg-green-50" : "border-primary/30 bg-primary/5"}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <span className="font-medium">AI-помощник</span>
                  </div>
                  {aiApplied && <span className="text-xs text-green-600">✓ Применено</span>}
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  AI заполнит описание, требования, форму одежды и предложит ставку — выберите категорию и нажмите кнопку.
                </p>
                <button
                  type="button"
                  onClick={handleAiFill}
                  disabled={!formData.category || aiLoading}
                  className="w-full h-11 bg-primary text-primary-foreground rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {aiLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Генерация...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Заполнить с AI
                    </>
                  )}
                </button>
                {!formData.category && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">Выберите категорию ниже</p>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block mb-3">
                  <span className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Название смены
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="Например: Бариста на утреннюю смену"
                  className="w-full h-14 px-4 bg-white border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block mb-3">Категория</label>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => { updateField("category", category); setAiApplied(false); }}
                      className={`h-12 rounded-xl transition-all text-sm ${
                        formData.category === category ? "bg-primary text-primary-foreground" : "bg-muted"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date & spots */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-3">
                    <span className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      Дата
                    </span>
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => updateField("date", e.target.value)}
                    className="w-full h-14 px-4 bg-white border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-3">
                    <span className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-primary" />
                      Мест
                    </span>
                  </label>
                  <input
                    type="number"
                    value={formData.spots}
                    onChange={(e) => updateField("spots", parseInt(e.target.value))}
                    min="1"
                    className="w-full h-14 px-4 bg-white border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>

              {/* Times */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-3">
                    <span className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary" />
                      Начало
                    </span>
                  </label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => updateField("startTime", e.target.value)}
                    className="w-full h-14 px-4 bg-white border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-3">
                    <span className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary" />
                      Конец
                    </span>
                  </label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => updateField("endTime", e.target.value)}
                    className="w-full h-14 px-4 bg-white border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block mb-3">
                  <span className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    Адрес
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  placeholder="ул. Тверская, 12"
                  className="w-full h-14 px-4 bg-white border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                  required
                />
              </div>

              {/* Rate with market hint */}
              <div>
                <label className="block mb-3">
                  <span className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Ставка (₽/час)
                  </span>
                </label>
                <input
                  type="number"
                  value={formData.rate}
                  onChange={(e) => updateField("rate", e.target.value)}
                  placeholder="500"
                  className={`w-full h-14 px-4 bg-white border-2 rounded-2xl focus:outline-none ${rateWarning ? "border-yellow-400 focus:border-yellow-500" : "border-border focus:border-primary"}`}
                  required
                />
                {marketRate && (
                  <div className={`mt-2 flex items-start gap-2 px-3 py-2 rounded-xl text-sm ${rateWarning ? "bg-yellow-50 text-yellow-700" : "bg-muted text-muted-foreground"}`}>
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      {rateWarning
                        ? `При такой ставке откликов может быть меньше. Рынок: ${marketRate.min}–${marketRate.max} ₽/час`
                        : `Средняя ставка по категории «${formData.category}»: ${marketRate.min}–${marketRate.max} ₽/час`
                      }
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block mb-3">Описание смены</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Краткое описание смены и обязанностей..."
                  className="w-full h-32 p-4 bg-white border-2 border-border rounded-2xl resize-none focus:outline-none focus:border-primary"
                  required
                />
              </div>

              {/* Requirements */}
              <div>
                <label className="block mb-3">Требования</label>
                <textarea
                  value={formData.requirements}
                  onChange={(e) => updateField("requirements", e.target.value)}
                  placeholder="Опыт работы, навыки, документы..."
                  className="w-full h-24 p-4 bg-white border-2 border-border rounded-2xl resize-none focus:outline-none focus:border-primary"
                />
              </div>

              {/* Dress code */}
              <div>
                <label className="block mb-3">
                  <span className="flex items-center gap-2">
                    <Shirt className="w-5 h-5 text-primary" />
                    Форма одежды
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.dress}
                  onChange={(e) => updateField("dress", e.target.value)}
                  placeholder="Черная футболка, джинсы"
                  className="w-full h-14 px-4 bg-white border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                />
              </div>

              {/* Monetization teaser */}
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-4 border border-purple-100">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">🚀</span>
                  <span className="font-medium text-sm">Продвинуть смену</span>
                  <span className="ml-auto px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs">Скоро</span>
                </div>
                <p className="text-xs text-muted-foreground">Поднимите смену в топ и получите в 3× больше откликов за первый час</p>
              </div>
            </>
          )}
        </div>

        {mode === "full" && (
          <div className="sticky bottom-0 bg-white border-t border-border px-6 py-4">
            <button type="submit" className="w-full h-14 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:shadow-xl transition-all">
              Опубликовать смену
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
