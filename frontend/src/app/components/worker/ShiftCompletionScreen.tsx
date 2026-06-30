import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Star, CheckCircle, TrendingUp, ArrowLeft } from "lucide-react";

export function ShiftCompletionScreen() {
  document.title = "GIGO - Shift Completion";

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();

  const shift = {
    title: "Бариста",
    company: "Coffee Lab",
    logo: "☕",
    duration: 8,
    rate: 500,
    earned: 4000,
    bonus: 200,
  };

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      navigate("/worker/my-shifts");
    }, 3000);
  };

  if (submitted) {
    return (
      <div className="h-screen flex flex-col bg-background items-center justify-center px-6">
        <div className="w-24 h-24 mb-6 bg-gradient-to-br from-[#22C55E] to-[#16A34A] rounded-full flex items-center justify-center">
          <CheckCircle className="w-12 h-12 text-white" strokeWidth={2} />
        </div>

        <h2 className="text-3xl mb-3 text-center">Отлично!</h2>
        <p className="text-center text-muted-foreground text-lg mb-8">
          Ваш отзыв отправлен
        </p>

        <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-lg mb-6">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">{shift.logo}</div>
            <h3 className="text-xl mb-1">{shift.title}</h3>
            <p className="text-muted-foreground">{shift.company}</p>
          </div>

          <div className="p-4 bg-gradient-to-br from-[#22C55E] to-[#16A34A] rounded-2xl text-white mb-4">
            <div className="text-sm mb-1 text-white/80">Ваш заработок</div>
            <div className="text-4xl mb-1">+{shift.earned} ₽</div>
            {shift.bonus > 0 && (
              <div className="text-sm text-white/80">+ бонус {shift.bonus} ₽ за отличную работу!</div>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 text-primary">
            <TrendingUp className="w-5 h-5" />
            <span>+5 ⭐ к вашему балансу</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="px-6 pt-8 pb-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#FF6B00] to-[#FF8533] rounded-full flex items-center justify-center text-4xl">
            {shift.logo}
          </div>

          <h1 className="text-3xl mb-3">Смена завершена!</h1>
          <p className="text-muted-foreground text-lg mb-6">
            Вы отработали {shift.duration} часов в {shift.company}
          </p>

          <div className="bg-white rounded-3xl p-6 shadow-lg mb-8">
            <div className="text-sm text-muted-foreground mb-2">Ваш заработок</div>
            <div className="text-5xl text-primary mb-1">+{shift.earned} ₽</div>
            <div className="text-muted-foreground">{shift.duration} часов × {shift.rate} ₽/час</div>
          </div>

          <h2 className="text-2xl mb-3">Оцените работодателя</h2>
          <p className="text-muted-foreground mb-6">
            Ваш отзыв поможет другим исполнителям
          </p>

          <div className="flex justify-center gap-3 mb-8">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                onClick={() => setRating(value)}
                className="transition-all hover:scale-110"
              >
                <Star
                  className={`w-12 h-12 ${
                    value <= rating
                      ? "text-[#F59E0B] fill-[#F59E0B]"
                      : "text-border"
                  }`}
                  strokeWidth={2}
                />
              </button>
            ))}
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-lg mb-8">
            <label className="block text-left mb-3">
              Комментарий (необязательно)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Расскажите о вашем опыте работы..."
              className="w-full h-32 p-4 bg-muted rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border-t border-border px-6 py-4">
        <button
          onClick={handleSubmit}
          disabled={rating === 0}
          className="w-full h-14 bg-primary text-primary-foreground rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all"
        >
          Отправить
        </button>
        <button
          onClick={() => navigate("/worker/my-shifts")}
          className="w-full h-12 mt-3 text-muted-foreground"
        >
          Пропустить
        </button>
      </div>
    </div>
  );
}
