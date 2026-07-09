import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Star, MapPin, Clock, Users, Shirt, FileCheck, Share2, X } from "lucide-react";
import { listPublicShifts } from "../../features/shifts/api";
import type { Shift } from "../../features/shifts/types";
import { formatShiftDateLabel, formatShiftTimeRange } from "../../features/shifts/utils";
import { filterImageUrls, getImageUrl } from "../../lib/image";
import { useAuth } from "../../contexts/AuthContext";
import { applyToShift, getWorkerShiftApplication } from "../../features/shift-applications/api";

function normalizeRequirements(requirements: Shift["requirements"]) {
  if (Array.isArray(requirements)) {
    return requirements.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  }

  if (typeof requirements === "string") {
    return requirements
      .split(/\r?\n|;/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizePhotos(photos: Shift["photos"]) {
  return filterImageUrls(photos);
}

export function ShiftDetailScreen() {
  document.title = "GIGO - Shift Detail";

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [hasApplied, setHasApplied] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();

  useEffect(() => {
    void listPublicShifts().then(setShifts).catch(() => setShifts([]));
  }, []);

  useEffect(() => {
    if (!session || !id) {
      return;
    }

    void getWorkerShiftApplication(Number(id), session.user.id)
      .then((application) => {
        setHasApplied(Boolean(application));
      })
      .catch(() => {
        setHasApplied(false);
      });
  }, [id, session]);

  const shift = useMemo(() => {
    const currentShift = shifts.find((item) => String(item.id) === id);

    if (currentShift) {
      const requirements = normalizeRequirements(currentShift.requirements);
      const photos = normalizePhotos(currentShift.photos);

        const fallbackLogo = "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=240&q=80";
        const fallbackHero = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80";

        return {
        id,
        title: currentShift.title,
        company: currentShift.company_name,
          logoUrl: getImageUrl(currentShift.company_logo_url, fallbackLogo),
          heroImageUrl: getImageUrl(currentShift.company_header_url ?? photos[0], fallbackHero),
        rating: currentShift.company_rating,
        reviews: 247,
        address: currentShift.location.address,
        date: formatShiftDateLabel(currentShift.shift_date),
        time: formatShiftTimeRange(currentShift),
        rate: currentShift.hourly_rate,
        spots: Math.max(currentShift.spots_total - currentShift.spots_filled, 0),
        totalSpots: currentShift.spots_total,
        description: currentShift.description,
        requirements: requirements.length ? requirements : ["Требования уточняются работодателем"],
        dress: currentShift.dress_code ?? "Форма одежды уточняется работодателем",
          photos: photos.length
            ? photos
            : [getImageUrl(currentShift.company_header_url, "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80")],
        coordinates: {
          lat: currentShift.location.latitude,
          lon: currentShift.location.longitude,
        },
      };
    }

    return {
      id,
      title: "Бариста",
      company: "Coffee Lab",
      logoUrl:
        "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=240&q=80",
      heroImageUrl:
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
      rating: 4.8,
      reviews: 247,
      address: "ул. Тверская, 12",
      date: "Сегодня, 2 июня",
      time: "10:00-18:00",
      rate: 500,
      spots: 2,
      totalSpots: 3,
      description: "Требуется опытный бариста в уютную кофейню в центре города. Работа на профессиональном оборудовании.",
      requirements: [
        "Опыт работы от 6 месяцев",
        "Знание основ латте-арт",
        "Приветливость и коммуникабельность",
      ],
      dress: "Черная футболка (выдается), черные джинсы, чистая обувь",
      photos: [
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
      ],
      coordinates: {
        lat: 55.7617,
        lon: 37.6095,
      },
    };
  }, [id, shifts]);

  const yandexMapUrl = `https://yandex.ru/map-widget/v1/?ll=${shift.coordinates.lon}%2C${shift.coordinates.lat}&mode=search&ol=geo&ouri=ymapsbm1%3A%2F%2Fgeo%3Fdata%3DCgg1NjY3MDM1MhJN0KDQvtGB0YHQuNGPLCDQnNC-0YHQutCy0LAsINCi0LLQtdGA0YHQutCw0Y8g0YPQu9C40YbQsCwgMTIiCg3sHkJCFW4rX0I%2C&z=16`;

  const handleApply = () => {
    setShowConfirmModal(true);
  };

  const confirmApply = () => {
    if (!session || !id) {
      setShowConfirmModal(false);
      return;
    }

    setIsApplying(true);
    void applyToShift(Number(id), session.user.id)
      .then(() => {
        setHasApplied(true);
        setShowConfirmModal(false);
        navigate(`/worker/shift/${id}/confirmation`);
      })
      .finally(() => {
        setIsApplying(false);
      });
  };

  const handleShare = async () => {
    const shareData = {
      title: shift.title,
      text: `${shift.title} в ${shift.company} — ${shift.rate} ₽/час`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Ссылка скопирована");
    } catch {
      alert("Не удалось открыть меню «Поделиться». Скопируйте ссылку из адресной строки.");
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background relative">
      <div className="flex-1 overflow-y-auto pb-24">
        <div className="relative h-64 overflow-hidden bg-muted">
          <img src={shift.heroImageUrl} alt={shift.company} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/30"></div>

          <button
            onClick={() => navigate(-1)}
            className="absolute top-6 left-6 w-10 h-10 bg-card/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          <button
            onClick={handleShare}
            className="absolute top-6 right-6 w-10 h-10 bg-card/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
          >
            <Share2 className="w-5 h-5" />
          </button>

          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/60 to-transparent text-white">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-16 h-16 bg-card rounded-2xl flex items-center justify-center text-4xl">
                <img src={shift.logoUrl} alt={`${shift.company} logo`} className="h-full w-full rounded-2xl object-cover" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl mb-1">{shift.company}</h1>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-white" />
                    <span>{shift.rating}</span>
                  </div>
                  <span className="text-white/80">•</span>
                  <span className="text-white/80">{shift.reviews} отзывов</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-6 bg-card">
          <h2 className="text-2xl mb-4">{shift.title}</h2>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-4 bg-muted rounded-2xl">
              <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                <Clock className="w-5 h-5" />
                <span className="text-sm">Время</span>
              </div>
              <div className="font-medium">{shift.date}</div>
              <div className="text-sm text-muted-foreground">{shift.time}</div>
            </div>

            <div className="p-4 bg-muted rounded-2xl">
              <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                <Users className="w-5 h-5" />
                <span className="text-sm">Мест</span>
              </div>
              <div className="font-medium">{shift.spots} из {shift.totalSpots}</div>
              <div className="text-sm text-success">Осталось мало</div>
            </div>
          </div>

          <div className="p-4 bg-muted rounded-2xl mb-6 text-foreground">
            <div className="text-sm mb-1 text-muted-foreground">Ставка</div>
            <div className="text-4xl">{shift.rate} ₽/час</div>
            <div className="text-sm text-muted-foreground mt-1">≈ {shift.rate * 8} ₽ за смену</div>
          </div>
        </div>

        <div className="h-3 bg-background"></div>

        <div className="px-6 py-6 bg-card">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-5 h-5 text-primary" />
            <h3 className="text-lg">Адрес</h3>
          </div>
          <p className="text-muted-foreground mb-4">{shift.address}</p>

          <div className="overflow-hidden rounded-2xl border border-border bg-muted/40">
            <iframe
              title="Локация вакансии на Яндекс Картах"
              src={yandexMapUrl}
              className="h-56 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="mt-4 rounded-2xl bg-muted px-4 py-3 text-foreground">
            <div className="text-sm text-muted-foreground mb-1">Расстояние от вас</div>
            <div className="font-medium">0.5 км • ~6 минут пешком</div>
          </div>
        </div>

        <div className="h-3 bg-background"></div>

        <div className="px-6 py-6 bg-card">
          <h3 className="text-lg mb-3">Описание</h3>
          <p className="text-muted-foreground leading-relaxed">{shift.description}</p>
        </div>

        <div className="h-3 bg-background"></div>

        <div className="px-6 py-6 bg-card">
          <div className="flex items-center gap-2 mb-4">
            <FileCheck className="w-5 h-5 text-primary" />
            <h3 className="text-lg">Требования</h3>
          </div>
          <ul className="space-y-3">
            {shift.requirements.map((req, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 rounded-full bg-success"></div>
                </div>
                <span className="text-muted-foreground">{req}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="h-3 bg-background"></div>

        <div className="px-6 py-6 bg-card">
          <div className="flex items-center gap-2 mb-3">
            <Shirt className="w-5 h-5 text-primary" />
            <h3 className="text-lg">Форма одежды</h3>
          </div>
          <p className="text-muted-foreground">{shift.dress}</p>
        </div>

        <div className="h-3 bg-background"></div>

        <div className="px-6 py-6 bg-card">
          <h3 className="text-lg mb-4">Фотографии</h3>
          <div className="-mx-6 overflow-x-auto px-6 scrollbar-hide">
            <div className="flex w-max gap-3">
              {shift.photos.map((photo, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedPhoto(photo)}
                  className="h-32 w-32 flex-shrink-0 overflow-hidden rounded-2xl bg-muted"
                >
                  <img src={photo} alt={`${shift.company} photo ${index + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border px-6 py-4">
        <button
          onClick={handleApply}
          disabled={hasApplied}
          className="w-full h-14 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:shadow-xl transition-all active:scale-98 disabled:opacity-60"
        >
          {hasApplied ? "Вы уже откликнулись" : "Откликнуться"}
        </button>
      </div>

      {showConfirmModal && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center px-6">
          <div className="bg-card rounded-3xl p-8 max-w-sm w-full">
            <div className="w-16 h-16 bg-gradient-to-br from-[#FF6B00] to-[#FF8533] rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
              ✓
            </div>

            <h3 className="text-2xl text-center mb-3">Подтвердите готовность</h3>
            <p className="text-center text-muted-foreground mb-8">
              Вы готовы выйти на смену {shift.date} с {shift.time}?
            </p>

            <div className="space-y-3">
              <button
                onClick={confirmApply}
                disabled={isApplying}
                className="w-full h-14 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-60"
              >
                {isApplying ? "Отправляем..." : "Подтвердить выход"}
              </button>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="w-full h-14 bg-muted rounded-2xl"
              >
                Отменить
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedPhoto && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col">
          <div className="flex justify-end p-6">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-card/15 text-white backdrop-blur"
              aria-label="Закрыть фото"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center p-6 pt-0">
            <img src={selectedPhoto} alt="Фото смены" className="max-h-full max-w-full rounded-2xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
