import { useNavigate } from "react-router-dom";
import { MapPin, Star, Settings, LogOut, ChevronRight } from "lucide-react";
import { EmployerTabBar } from "../shared/EmployerTabBar";

const reviews = [
  { id: 1, worker: "Максим И.", rating: 5, text: "Отличный работодатель, все как договаривались", date: "1 июня 2026", avatar: "👤" },
  { id: 2, worker: "Анна К.", rating: 5, text: "Приятная атмосфера, вежливый персонал", date: "31 мая 2026", avatar: "👩" },
  { id: 3, worker: "Дмитрий М.", rating: 4, text: "Хорошие условия работы", date: "30 мая 2026", avatar: "👨" },
];

export function CompanyProfileScreen() {
  document.title = "GIGO - Company Profile";

  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="flex-1 overflow-y-auto pb-4">
      <div className="bg-gradient-to-br from-[#0F172A] to-[#334155] px-6 pt-12 pb-8">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-5xl">☕</div>
          <div className="flex-1 text-white pt-2">
            <h1 className="text-2xl mb-2">Coffee Lab</h1>
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-5 h-5 fill-white" />
              <span className="text-xl">4.8</span>
              <span className="text-white/60">• 247 отзывов</span>
            </div>
            <div className="flex items-center gap-1 text-white/80">
              <MapPin className="w-4 h-4" />
              <span>3 точки в Москве</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        <div className="bg-white rounded-3xl p-6 shadow-lg">
          <h3 className="text-lg mb-4">Информация о компании</h3>
          <div className="space-y-3 text-sm">
            <div><span className="text-muted-foreground">ИНН:</span> <span className="ml-2">7701234567</span></div>
            <div><span className="text-muted-foreground">Опубликовано смен:</span> <span className="ml-2">247</span></div>
            <div><span className="text-muted-foreground">На платформе с:</span> <span className="ml-2">Января 2025</span></div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-lg">
          <h3 className="text-lg mb-4">Адреса точек</h3>
          <div className="space-y-3">
            {[
              { name: "Coffee Lab Тверская", address: "ул. Тверская, 12" },
              { name: "Coffee Lab Кутузовский", address: "Кутузовский пр-т, 48" },
              { name: "Coffee Lab Мира", address: "пр-т Мира, 102" },
            ].map((location, i) => (
              <div key={i} className="p-4 bg-muted rounded-xl">
                <div className="font-medium mb-1">{location.name}</div>
                <div className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {location.address}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-lg">
          <h3 className="text-lg mb-4">Отзывы исполнителей</h3>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="p-4 bg-muted rounded-2xl">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xl">
                    {review.avatar}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{review.worker}</span>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < review.rating ? "text-[#F59E0B] fill-[#F59E0B]" : "text-border"}`} />
                        ))}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">{review.date}</div>
                  </div>
                </div>
                <p className="text-sm">{review.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <button
            onClick={() => alert("Настройки появятся в следующей версии")}
            className="w-full flex items-center justify-between p-4 bg-white rounded-2xl shadow-md"
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-muted-foreground" />
              <span>Настройки компании</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center justify-between p-4 bg-white rounded-2xl shadow-md text-destructive"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5" />
              <span>Выйти из аккаунта</span>
            </div>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      </div>

      <EmployerTabBar />
    </div>
  );
}
