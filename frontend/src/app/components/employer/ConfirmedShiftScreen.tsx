import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MapPin, Clock, Phone, CheckCircle, Star, MessageCircle } from "lucide-react";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { useAuth } from "../../contexts/AuthContext";
import { listConfirmedShiftApplicants } from "../../features/shift-applications/api";
import { getImageUrl } from "../../lib/image";

type ConfirmedWorker = {
  id: number;
  name: string;
  rating: number;
  phone: string;
  status: "confirmed" | "arrived";
  avatar: string;
};

export function ConfirmedShiftScreen() {
  document.title = "GIGO - Confirmed Shift";

  const { id } = useParams();
  const { session } = useAuth();
  const [contactOpen, setContactOpen] = useState<number | null>(null);
  const [confirmedWorkers, setConfirmedWorkers] = useState<ConfirmedWorker[]>([]);

  useEffect(() => {
    if (!session || !id) {
      return;
    }

    void listConfirmedShiftApplicants(Number(id), session.user.id)
      .then((items) => {
        setConfirmedWorkers(
          items.map((item) => ({
            id: item.worker_user_id,
            name: `${item.first_name} ${item.last_name}`.trim(),
            rating: 4.8,
            phone: item.phone,
            status: item.status === "confirmed" ? "confirmed" : "arrived",
            avatar: item.avatar_url ? getImageUrl(item.avatar_url, "") : "",
          })),
        );
      })
      .catch(() => {
        setConfirmedWorkers([]);
      });
  }, [id, session]);

  return (
    <div className="h-screen flex flex-col bg-background">
      <EmployerPageHeader title="Подтвержденная смена" subtitle="Бариста" />

      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="mb-6 rounded-3xl border border-border bg-card p-6 shadow-none">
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
              <div key={worker.id} className="rounded-2xl border border-border bg-card p-5 shadow-none">
                <div className="flex items-start gap-4 mb-4">
                  <div className="h-14 w-14 overflow-hidden rounded-full bg-muted flex-shrink-0">
                    <img src={worker.avatar} alt={worker.name} className="h-full w-full object-cover" />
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

        <div className="rounded-3xl border border-border bg-card p-6 shadow-none">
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
