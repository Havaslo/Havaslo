import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LoaderCircle, Smartphone } from "lucide-react";

import { useAuth } from "@/app/contexts/AuthContext";
import { loginWithPhone } from "@/app/features/auth/api";
import { ApiError } from "@/app/lib/api";
import type { UserRole } from "@/app/features/auth/types";

function getRoleHomePath(role: UserRole) {
  return role === "worker" ? "/worker/home" : "/employer/profile/setup";
}

function normalizePhoneInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (!digits) {
    return "";
  }

  if (digits[0] === "7") {
    return `+${digits}`;
  }

  if (digits[0] === "8") {
    return `+7${digits.slice(1)}`;
  }

  if (digits.length === 10) {
    return `+7${digits}`;
  }

  return `+${digits}`;
}

export function AuthScreen() {
  document.title = "GIGO - Вход";

  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { setSession } = useAuth();

  useEffect(() => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userPassword");
  }, []);

  const role = useMemo<UserRole>(() => {
    const rawRole = localStorage.getItem("userRole");
    return rawRole === "worker" ? "worker" : "employer";
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("userRole")) {
      navigate("/role-selection", { replace: true });
    }
  }, [navigate]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      setError(null);

      const response = await loginWithPhone(phone, role);
      setSession({
        user: response.user,
        activeRole: response.active_role,
        requiresProfileSetup: response.requires_profile_setup,
      });

      if (response.active_role === "worker" && response.requires_profile_setup) {
        navigate("/worker/profile/setup", { replace: true });
        return;
      }

      navigate(getRoleHomePath(response.active_role));
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        const details = caughtError.details as { detail?: Array<{ loc?: Array<string | number>; msg?: string }> } | null;
        const firstIssue = details?.detail?.[0];

        if (caughtError.status === 422 && firstIssue?.msg) {
          setError(`Ошибка входа: ${firstIssue.msg}.`);
        } else if (caughtError.status === 503) {
          setError("Сервис входа временно недоступен. Попробуйте еще раз.");
        } else {
          setError(`Не удалось выполнить вход. Код ошибки: ${caughtError.status}.`);
        }
      } else {
        setError("Не удалось выполнить вход. Попробуйте еще раз.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const roleLabel = role === "worker" ? "Работник" : "Работодатель";

  return (
    <div className="h-screen flex flex-col bg-card">
      <div className="p-6 flex items-center">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handlePhoneSubmit} className="flex-1 px-8 flex flex-col">
        <div className="flex-1 flex flex-col items-center text-center">
          <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-[#FF6B00]/12">
            <Smartphone className="h-10 w-10 text-[#FF6B00]" strokeWidth={2.2} />
          </div>

          <h1 className="text-3xl mb-3">Введите номер телефона</h1>
          <p className="text-muted-foreground text-lg mb-3">
            Вход по номеру телефона для роли: {roleLabel}
          </p>

          <div className="mb-8 w-full text-left">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(normalizePhoneInput(e.target.value))}
              placeholder="+7 (___) ___-__-__"
              className="w-full h-14 px-4 bg-muted rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus
              inputMode="tel"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>

          {error ? <p className="w-full text-left text-sm text-destructive">{error}</p> : null}
        </div>

        <div className="pb-8">
          <button
            type="submit"
            disabled={phone.replace(/\D/g, "").length < 10 || isSubmitting}
            className="w-full h-14 bg-primary text-primary-foreground rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all active:scale-98 inline-flex items-center justify-center gap-2"
          >
            {isSubmitting ? <LoaderCircle className="h-5 w-5 animate-spin" /> : null}
            {isSubmitting ? "Входим..." : "Войти"}
          </button>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Нажимая кнопку, вы соглашаетесь с{" "}
            <span className="text-primary">политикой конфиденциальности</span>
          </p>
        </div>
      </form>
    </div>
  );
}
