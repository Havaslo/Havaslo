import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Clock, Phone, CheckCircle, Star, MessageCircle } from "lucide-react";

const confirmedWorkers = [
  { id: 1, name: "Максим И.", rating: 4.8, phone: "+7 (999) 123-45-67", status: "confirmed", avatar: "👤" },
  { id: 2, name: "Анна К.", rating: 5.0, phone: "+7 (999) 234-56-78", status: "arrived", avatar: "👩" },
];

export function ConfirmedShiftScreen() {
  document.title = "GIGO - Confirmed Shift";

  const navigate = useNavigate();
  const [contactOpen, setContactOpen] = useState<number | null>(null);

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="bg-white px-6 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl">Подтвержденная смена</h1>
            <p className="text-muted-foreground">Бариста</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="bg-white rounded-3xl p-6 shadow-lg mb-6">
          <h3 className="text-lg mb-4">Детали смены</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <div><div className="text-sm text-muted-foreground">Время</div><div>Сегодня, 10:00-18:00</div></div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-muted-foreground" />
              <div><div className="text-sm text-muted-foreground">Адрес</div><div>ул. Тверская, 12</div></div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg mb-4">Назначенные сотрудники ({confirmedWorkers.length})</h3>
          <div className="space-y-3">
            {confirmedWorkers.map((worker) => (
              <div key={worker.id} className="bg-white rounded-2xl p-5 shadow-md">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#FF6B00] to-[#FF8533] rounded-full flex items-center justify-center text-2xl flex-shrink-0">
                    {worker.avatar}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-lg mb-1">{worker.name}</h4>
                        <button
                      onClick={() => setContactOpen(contactOpen === worker.id ? null : worker.id)}
                      className="text-sm text-primary flex items-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Связаться
                    </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                        <span>{worker.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
                {contactOpen === worker.id && (
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <a href={`tel:${worker.phone}`} className="flex items-center justify-center gap-2 h-10 bg-blue-50 text-blue-700 rounded-xl text-sm">
                      <Phone className="w-4 h-4" />
                      Позвонить
                    </a>
                    <a href={`https://t.me/worker`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 h-10 bg-sky-50 text-sky-700 rounded-xl text-sm">
                      ✈ Telegram
                    </a>
                    <a href={`https://wa.me/79991234567`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 h-10 bg-green-50 text-green-700 rounded-xl text-sm">
                      💬 WhatsApp
                    </a>
                    <button onClick={() => alert("Чат появится в следующей версии")} className="flex items-center justify-center gap-2 h-10 bg-muted text-muted-foreground rounded-xl text-sm">
                      <MessageCircle className="w-4 h-4" />
                      Сообщение
                    </button>
                  </div>
                )}
                <div className={`flex items-center justify-center gap-2 py-3 rounded-xl ${worker.status === "arrived" ? "bg-success/10 text-success" : "bg-primary/10 text-primary"}`}>
                  <CheckCircle className="w-5 h-5" />
                  <span>{worker.status === "arrived" ? "Прибыл на место" : "Ожидает подтверждения"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-lg">
          <h3 className="text-lg mb-4">Чек-лист выхода</h3>
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 bg-muted rounded-xl">
              <input type="checkbox" className="w-5 h-5" defaultChecked />
              <span>Все сотрудники подтвердили выход</span>
            </label>
            <label className="flex items-center gap-3 p-3 bg-muted rounded-xl">
              <input type="checkbox" className="w-5 h-5" defaultChecked />
              <span>Проведен инструктаж</span>
            </label>
            <label className="flex items-center gap-3 p-3 bg-muted rounded-xl">
              <input type="checkbox" className="w-5 h-5" />
              <span>Выдана форма одежды</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
