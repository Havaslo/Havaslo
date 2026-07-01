import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const slides = [
  {
    title: "Находите смены рядом",
    description: "Тысячи вакансий на сегодня, завтра и ближайшие дни в вашем городе",
    illustration: "/onboarding-find-shifts.svg",
  },
  {
    title: "Получайте оплату за реальные смены",
    description: "Прозрачные условия, честная оплата и быстрый вывод средств",
    illustration: "/onboarding-get-paid.svg",
  },
  {
    title: "Работайте с проверенными работодателями",
    description: "Рейтинговая система и отзывы для безопасного выбора",
    illustration: "/onboarding-trusted-employers.svg",
  },
];

export function OnboardingScreen() {
  document.title = "GIGO - Onboarding";

  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      navigate("/role-selection");
    }
  };

  const slide = slides[currentSlide];

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-background to-muted">
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <div className="mb-10 flex w-full max-w-sm items-center justify-center">
          <img
            src={slide.illustration}
            alt={slide.title}
            className={`w-full object-contain ${
              currentSlide === 2 ? "h-72 max-w-[360px]" : "h-64 max-w-[320px]"
            }`}
          />
        </div>

        <h1 className="text-3xl text-center mb-4 text-foreground">
          {slide.title}
        </h1>

        <p className="text-center text-muted-foreground text-lg leading-relaxed">
          {slide.description}
        </p>
      </div>

      <div className="px-8 pb-12">
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentSlide ? "w-8 bg-primary" : "w-2 bg-border"
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="w-full h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-98"
        >
          <span className="text-lg">{currentSlide === slides.length - 1 ? "Начать" : "Далее"}</span>
          <ChevronRight className="w-6 h-6" />
        </button>

        <button
          onClick={() => navigate("/role-selection")}
          className="w-full h-12 mt-3 text-muted-foreground"
        >
          Пропустить
        </button>
      </div>
    </div>
  );
}
