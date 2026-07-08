import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export function RoleSelectionScreen() {
  document.title = "GIGO - Role Selection";

  const navigate = useNavigate();

  const handleRoleSelect = (role: "worker" | "employer") => {
    localStorage.setItem("userRole", role);
    navigate("/auth");
  };

  return (
    <div className="flex h-dvh overflow-hidden flex-col bg-gradient-to-br from-background to-muted">
      <div className="px-5 pt-5 pb-3" style={{ paddingTop: "calc(1.25rem + env(safe-area-inset-top, 0px))" }}>
        <button
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <div
        className="flex-1 px-6 pb-6"
        style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="flex h-full flex-col justify-center gap-5">
        <div className="mb-2 text-center">
          <div className="mb-4 text-4xl">👋</div>
          <h1 className="mb-2 text-2xl">Кто вы?</h1>
          <p className="text-base text-muted-foreground">
            Выберите роль для начала работы
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => handleRoleSelect("worker")}
            className="w-full rounded-3xl border-2 border-transparent bg-card p-6 transition-all active:scale-98 hover:border-primary"
          >
            <div className="flex flex-col items-center text-center">
              <img src="/ya-ishchu-podrabotku.svg" alt="Я ищу подработку" className="mb-4 h-24 w-24 object-contain" />
              <div>
                <h3 className="mb-1 text-lg">Я ищу подработку</h3>
                <p className="text-sm text-muted-foreground">
                  Найду смены рядом с собой
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleRoleSelect("employer")}
            className="w-full rounded-3xl border-2 border-transparent bg-card p-6 transition-all active:scale-98 hover:border-primary"
          >
            <div className="flex flex-col items-center text-center">
              <img src="/ya-ishchu-sotrudnikov.svg" alt="Я ищу сотрудников" className="mb-4 h-24 w-24 object-contain" />
              <div>
                <h3 className="mb-1 text-lg">Я ищу сотрудников</h3>
                <p className="text-sm text-muted-foreground">
                  Опубликую вакансии для бизнеса
                </p>
              </div>
            </div>
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
