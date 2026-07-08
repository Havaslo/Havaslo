import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar, Clock, MapPin, Users, DollarSign, FileText,
  Shirt, Sparkles, Zap, AlertCircle, Crosshair, Link as LinkIcon
} from "lucide-react";
import { YandexMap } from "../shared/YandexMap";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { apiRequest } from "../../lib/api";
import { loadYandexMaps, parseYandexMapsLink } from "../../lib/yandexMaps";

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
  const [addressSuggestions, setAddressSuggestions] = useState<Array<{ title: string; subtitle: string; lat: number; lng: number }>>([]);
  const [isSuggestingAddress, setIsSuggestingAddress] = useState(false);
  const [selectedCoordinates, setSelectedCoordinates] = useState<[number, number] | null>(null);
  const [mapLink, setMapLink] = useState("");
  const [locationError, setLocationError] = useState<string | null>(null);

  const navigate = useNavigate();

  const marketRate = formData.category ? marketRates[formData.category] : null;
  const rateNum = parseInt(formData.rate);
  const rateWarning = marketRate && !isNaN(rateNum) && rateNum < marketRate.min;
  const previewPoint = useMemo(() => {
    if (!selectedCoordinates) return [];

    return [{
      id: "preview",
      title: formData.title || formData.category || "Новая смена",
      company: "Ваша компания",
      rate: Number(formData.rate) || undefined,
      duration: formData.startTime && formData.endTime ? 8 : undefined,
      lat: selectedCoordinates[1],
      lng: selectedCoordinates[0],
      address: formData.address,
    }];
  }, [selectedCoordinates, formData.title, formData.category, formData.rate, formData.address, formData.startTime, formData.endTime]);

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

  useEffect(() => {
    if (formData.address.trim().length < 3) {
      setAddressSuggestions([]);
      return;
    }

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        setIsSuggestingAddress(true);
        setLocationError(null);
        const ymaps3 = await loadYandexMaps();
        const { YMapGeocoder } = await ymaps3.import("@yandex/ymaps3-geocoder");
        const geocoder = new YMapGeocoder();
        const result = await geocoder.suggest({
          text: `Москва, ${formData.address}`,
          types: ["geo"],
        });

        if (cancelled) return;

        const suggestions = (result?.items ?? []).slice(0, 5).map((item: any) => ({
          title: item.title?.text ?? item.displayName ?? item.name ?? "Адрес",
          subtitle: item.subtitle?.text ?? item.description ?? "",
          lat: item.geometry?.coordinates?.[1] ?? item.coordinates?.[1] ?? 55.7558,
          lng: item.geometry?.coordinates?.[0] ?? item.coordinates?.[0] ?? 37.6176,
        }));

        setAddressSuggestions(suggestions);
      } catch {
        if (!cancelled) {
          setLocationError("Не удалось загрузить подсказки адреса");
        }
      } finally {
        if (!cancelled) {
          setIsSuggestingAddress(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [formData.address]);

  const applySuggestion = (suggestion: { title: string; subtitle: string; lat: number; lng: number }) => {
    updateField("address", [suggestion.title, suggestion.subtitle].filter(Boolean).join(", "));
    setSelectedCoordinates([suggestion.lng, suggestion.lat]);
    setAddressSuggestions([]);
    setLocationError(null);
  };

  const applyMapLink = () => {
    const parsed = parseYandexMapsLink(mapLink);
    if (!parsed) {
      setLocationError("Ссылка Яндекс Карт не распознана");
      return;
    }

    setSelectedCoordinates([parsed.lng, parsed.lat]);
    setLocationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoordinates) {
      setLocationError("Укажите точную точку смены на карте");
      return;
    }
    navigate("/employer/manage-shifts");
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-card">
        <EmployerPageHeader
          title="Создать смену"
          bottomSlot={
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <button
                type="button"
                onClick={() => setMode("quick")}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm transition-all ${mode === "quick" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                <Zap className="w-4 h-4" />
                Быстрое создание
              </button>
              <button
                type="button"
                onClick={() => setMode("full")}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm transition-all ${mode === "full" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                <FileText className="w-4 h-4" />
                Полная форма
              </button>
            </div>
          }
        />
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-6">

          {/* Quick creation mode */}
          {mode === "quick" && (
            <div className="rounded-3xl border border-orange-400/20 bg-[linear-gradient(135deg,rgba(24,18,16,0.96),rgba(58,30,18,0.88))] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.28)] backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-5 h-5 text-orange-300" />
                <h3 className="font-medium text-orange-50">Опишите смену одной строкой</h3>
              </div>
              <p className="text-sm text-orange-100/75 mb-3">
                Например: "Нужен бариста завтра с 8:00 до 20:00, Патриаршие, 500 ₽"
              </p>
              <textarea
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Нужен повар сегодня с 14:00 до 22:00, Тверская, 700 ₽..."
                className="w-full h-20 resize-none rounded-2xl border border-orange-300/15 bg-black/25 p-4 text-sm text-orange-50 placeholder:text-orange-100/40 focus:outline-none focus:ring-2 focus:ring-orange-300/35"
              />
              <button
                type="button"
                onClick={handleQuickFill}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 text-white shadow-[0_10px_24px_rgba(249,115,22,0.35)] transition-colors hover:bg-orange-400"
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
                  className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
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
                    className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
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
                    className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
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
                    className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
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
                    className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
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
                  onChange={(e) => {
                    updateField("address", e.target.value);
                    setLocationError(null);
                  }}
                  placeholder="ул. Тверская, 12"
                  className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
                  required
                />

                {(isSuggestingAddress || addressSuggestions.length > 0) && (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    {isSuggestingAddress && (
                      <div className="px-4 py-3 text-sm text-muted-foreground">Ищем адреса…</div>
                    )}
                    {addressSuggestions.map((suggestion, index) => (
                      <button
                        key={`${suggestion.title}-${index}`}
                        type="button"
                        onClick={() => applySuggestion(suggestion)}
                        className="block w-full border-b border-border px-4 py-3 text-left last:border-b-0 hover:bg-muted/50"
                      >
                        <div className="text-sm">{suggestion.title}</div>
                        {suggestion.subtitle && (
                          <div className="mt-1 text-xs text-muted-foreground">{suggestion.subtitle}</div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-4 rounded-2xl border border-dashed border-border bg-muted/40 p-4">
                  <div className="flex items-center gap-2 text-sm">
                    <LinkIcon className="h-4 w-4 text-primary" />
                    Можно вставить ссылку на Яндекс Карты
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      type="url"
                      value={mapLink}
                      onChange={(e) => setMapLink(e.target.value)}
                      placeholder="https://yandex.ru/maps/..."
                      className="h-12 flex-1 rounded-2xl border-2 border-border bg-card px-4 focus:outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={applyMapLink}
                      className="rounded-2xl bg-card px-4 text-sm shadow-sm"
                    >
                      Применить
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-3xl bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Crosshair className="h-4 w-4 text-primary" />
                        Точная точка смены
                      </div>
                      <p className="mt-1 text-sm">Нажмите на карту, чтобы поставить пин максимально точно — вплоть до дома или входа.</p>
                    </div>
                    {selectedCoordinates && (
                      <div className="rounded-full bg-card px-3 py-2 text-xs shadow-sm">
                        {selectedCoordinates[1].toFixed(5)}, {selectedCoordinates[0].toFixed(5)}
                      </div>
                    )}
                  </div>

                  <YandexMap
                    points={previewPoint}
                    selectedPointId="preview"
                    center={selectedCoordinates ?? [37.6176, 55.7558]}
                    zoom={selectedCoordinates ? 16 : 12}
                    editablePin={selectedCoordinates}
                    onEditablePinChange={setSelectedCoordinates}
                    heightClassName="h-[280px]"
                  />
                </div>

                {locationError && (
                  <p className="mt-3 text-sm text-destructive">{locationError}</p>
                )}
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
                  className={`w-full h-14 px-4 bg-card border-2 rounded-2xl focus:outline-none ${rateWarning ? "border-yellow-400 focus:border-yellow-500" : "border-border focus:border-primary"}`}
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
                  className="w-full h-32 p-4 bg-card border-2 border-border rounded-2xl resize-none focus:outline-none focus:border-primary"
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
                  className="w-full h-24 p-4 bg-card border-2 border-border rounded-2xl resize-none focus:outline-none focus:border-primary"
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
                  className="w-full h-14 px-4 bg-card border-2 border-border rounded-2xl focus:outline-none focus:border-primary"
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
          <div className="sticky bottom-0 bg-card border-t border-border px-6 py-4">
            <button type="submit" className="w-full h-14 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:shadow-xl transition-all">
              Опубликовать смену
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
