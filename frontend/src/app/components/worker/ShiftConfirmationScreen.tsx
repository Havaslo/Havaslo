import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Clock, Phone, CheckCircle } from "lucide-react";

export function ShiftConfirmationScreen() {
  document.title = "GIGO - Shift Confirmation";

  const [status, setStatus] = useState<"waiting" | "confirmed">("waiting");
  const { id } = useParams();
  const navigate = useNavigate();

  const shift = {
    title: "Бариста",
    company: "Coffee Lab",
    logoUrl:
      "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=240&q=80",
    date: "Сегодня, 2 июня",
    time: "10:00-18:00",
    address: "ул. Тверская, 12",
    contact: "+7 (495) 123-45-67",
    adminName: "Мария Иванова",
  };

  const handleConfirmArrival = () => {
    setStatus("confirmed");
    setTimeout(() => {
      navigate("/worker/my-shifts");
    }, 2000);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="bg-white px-6 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl">Подтверждение выхода</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="bg-white rounded-3xl p-6 border border-gray-200 mb-6">
          <div className="mb-6 flex flex-col items-start">
            <div className="mb-4 h-16 w-16 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-border/60">
              <img src={shift.logoUrl} alt={`${shift.company} logo`} className="h-full w-full object-cover" />
            </div>
            <div>
              <h2 className="text-xl mb-1">{shift.title}</h2>
              <p className="text-muted-foreground">{shift.company}</p>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Время смены</div>
                <div>{shift.date}, {shift.time}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Адрес</div>
                <div>{shift.address}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Контакт администратора</div>
                <div>{shift.adminName}</div>
                <a href={`tel:${shift.contact}`} className="text-primary text-sm">
                  {shift.contact}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-gray-200 text-center">
          {status === "waiting" ? (
            <>
              <div className="w-48 h-48 mx-auto mb-6 bg-muted rounded-3xl flex items-center justify-center">
                <div className="text-8xl">📱</div>
              </div>

              <h3 className="text-2xl mb-3">QR-код для подтверждения</h3>
              <p className="text-muted-foreground mb-8">
                Покажите этот экран администратору для подтверждения прибытия
              </p>

              <div className="w-full h-px bg-border mb-8"></div>

              <button
                onClick={handleConfirmArrival}
                className="w-full h-14 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:shadow-xl transition-all mb-3"
              >
                Я на месте
              </button>

              <p className="text-sm text-muted-foreground">
                или попросите администратора отсканировать QR-код
              </p>
            </>
          ) : (
            <>
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-[#22C55E] to-[#16A34A] rounded-full flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-white" strokeWidth={2} />
              </div>

              <h3 className="text-2xl mb-3 text-success">Смена началась!</h3>
              <p className="text-muted-foreground mb-6">
                Ваш выход подтвержден. Успешной работы!
              </p>

              <div className="bg-muted rounded-2xl p-4">
                <div className="text-sm text-muted-foreground mb-1">Начало смены</div>
                <div className="text-xl">10:00</div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
