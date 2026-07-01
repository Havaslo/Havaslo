import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Smartphone } from "lucide-react";

export function AuthScreen() {
  document.title = "GIGO - Auth";

  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("code");
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const role = localStorage.getItem("userRole");
    if (role === "worker") {
      navigate("/worker/home");
    } else {
      navigate("/employer/dashboard");
    }
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      <div className="p-6 flex items-center">
        <button
          onClick={() => step === "code" ? setStep("phone") : navigate(-1)}
          className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      {step === "phone" ? (
        <form onSubmit={handlePhoneSubmit} className="flex-1 px-8 flex flex-col">
          <div className="flex-1 flex flex-col items-center text-center">
            <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-[#FF6B00]/12">
              <Smartphone className="h-10 w-10 text-[#FF6B00]" strokeWidth={2.2} />
            </div>

            <h1 className="text-3xl mb-3">Введите номер телефона</h1>
            <p className="text-muted-foreground text-lg mb-8">
              Мы отправим вам код подтверждения
            </p>

            <div className="mb-6 w-full text-left">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (___) ___-__-__"
                className="w-full h-14 px-4 bg-muted rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-primary"
                autoFocus
              />
            </div>
          </div>

          <div className="pb-8">
            <button
              type="submit"
              disabled={phone.length < 10}
              className="w-full h-14 bg-primary text-primary-foreground rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all active:scale-98"
            >
              Получить код
            </button>

            <p className="text-center text-sm text-muted-foreground mt-6">
              Нажимая кнопку, вы соглашаетесь с{" "}
              <span className="text-primary">политикой конфиденциальности</span>
            </p>
          </div>
        </form>
      ) : (
        <form onSubmit={handleCodeSubmit} className="flex-1 px-6 flex flex-col">
          <div className="flex-1 flex flex-col items-center text-center">
            <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-[#22C55E]/12">
              <Check className="h-10 w-10 text-[#16A34A]" strokeWidth={2.5} />
            </div>

            <h1 className="text-3xl mb-3">Введите код</h1>
            <p className="text-muted-foreground text-lg mb-8">
              Отправили SMS на {phone}
            </p>

            <div className="flex gap-3 mb-6 justify-center">
              {[0, 1, 2, 3].map((i) => (
                <input
                  key={i}
                  type="text"
                  maxLength={1}
                  value={code[i] || ""}
                  onChange={(e) => {
                    const newCode = code.split("");
                    newCode[i] = e.target.value;
                    setCode(newCode.join(""));
                    if (e.target.value && i < 3) {
                      const next = e.target.parentElement?.children[i + 1] as HTMLInputElement;
                      next?.focus();
                    }
                  }}
                  className="w-16 h-16 text-center text-2xl bg-muted rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary"
                  autoFocus={i === 0}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setStep("phone")}
              className="text-primary text-center"
            >
              Отправить код повторно
            </button>
          </div>

          <div className="pb-8">
            <button
              type="submit"
              disabled={code.length < 4}
              className="w-full h-14 bg-primary text-primary-foreground rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all active:scale-98"
            >
              Войти
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
