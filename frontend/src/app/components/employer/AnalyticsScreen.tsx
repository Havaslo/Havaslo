import { TrendingUp, TrendingDown, DollarSign, Star, Calendar } from "lucide-react";
import { EmployerTabBar } from "../shared/EmployerTabBar";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";

export function AnalyticsScreen() {
  document.title = "GIGO - Employer Analytics";

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-white">
        <EmployerPageHeader title="Аналитика" />
      </div>
      <div className="flex-1 overflow-y-auto">

      <div className="px-6 py-6 space-y-6">
        <div className="rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
          <h2 className="text-lg mb-4">Период: Июнь 2026</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gradient-to-br from-[#22C55E] to-[#16A34A] rounded-2xl text-white">
              <div className="flex items-center justify-between mb-2">
                <Calendar className="w-5 h-5" />
                <div className="flex items-center gap-1 text-xs bg-white/20 px-2 py-1 rounded-full">
                  <TrendingUp className="w-3 h-3" /><span>+12%</span>
                </div>
              </div>
              <div className="text-3xl mb-1">47</div>
              <div className="text-sm text-white/80">Закрыто смен</div>
            </div>
            <div className="p-4 bg-gradient-to-br from-[#FF6B00] to-[#FF8533] rounded-2xl text-white">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-5 h-5" />
                <div className="flex items-center gap-1 text-xs bg-white/20 px-2 py-1 rounded-full">
                  <TrendingDown className="w-3 h-3" /><span>-5%</span>
                </div>
              </div>
              <div className="text-3xl mb-1">650 ₽</div>
              <div className="text-sm text-white/80">Средняя ставка</div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
          <h3 className="text-lg mb-4">Финансы</h3>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground">Всего выплачено</span>
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div className="text-2xl">284,500 ₽</div>
            </div>
            <div className="p-4 bg-muted rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground">Средний чек смены</span>
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div className="text-2xl">5,200 ₽</div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
          <h3 className="text-lg mb-4">Лучшие исполнители</h3>
          <div className="space-y-3">
            {[
              { name: "Максим И.", shifts: 12, rating: 4.8, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80" },
              { name: "Анна К.", shifts: 10, rating: 5.0, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80" },
              { name: "Дмитрий М.", shifts: 8, rating: 4.9, avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80" },
            ].map((worker, i) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-muted rounded-xl">
                <div className="h-10 w-10 overflow-hidden rounded-full bg-muted">
                  <img src={worker.avatar} alt={worker.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">{worker.name}</div>
                  <div className="text-sm text-muted-foreground">{worker.shifts} смен в этом месяце</div>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                  <span>{worker.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#D1D5DB] bg-white p-6 shadow-none">
          <h3 className="text-lg mb-4">Самые успешные смены</h3>
          <div className="space-y-3">
            {[
              { position: "Бариста", date: "1 июня", workers: 3, rating: 5.0 },
              { position: "Официант", date: "31 мая", workers: 2, rating: 4.9 },
              { position: "Курьер", date: "30 мая", workers: 5, rating: 4.8 },
            ].map((shift, i) => (
              <div key={i} className="p-4 bg-muted rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="font-medium">{shift.position}</div>
                    <div className="text-sm text-muted-foreground">{shift.date} • {shift.workers} сотрудников</div>
                  </div>
                  <div className="flex items-center gap-1 text-success">
                    <Star className="w-4 h-4 fill-success" />
                    <span>{shift.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>

      <EmployerTabBar />
    </div>
  );
}
