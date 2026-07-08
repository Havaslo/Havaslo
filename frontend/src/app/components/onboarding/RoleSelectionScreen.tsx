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
    <div className="flex min-h-dvh flex-col bg-gradient-to-br from-background to-muted">
      <div className="p-6" style={{ paddingTop: "calc(1.5rem + env(safe-area-inset-top, 0px))" }}>
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <div
        className="flex-1 overflow-y-auto px-8 pb-8"
        style={{ paddingBottom: "calc(2rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="flex min-h-full flex-col justify-center py-8">
        <div className="mb-12 text-center">
          <div className="text-5xl mb-6">👋</div>
          <h1 className="text-3xl mb-3">Кто вы?</h1>
          <p className="text-muted-foreground text-lg">
            Выберите роль для начала работы
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => handleRoleSelect("worker")}
            className="w-full rounded-3xl border-2 border-transparent bg-card p-8 transition-all active:scale-98 hover:border-primary"
          >
            <div className="flex flex-col items-center text-center">
              <img src="/ya-ishchu-podrabotku.svg" alt="Я ищу подработку" className="mb-6 h-32 w-32 object-contain" />
              <div>
                <h3 className="text-xl mb-1">Я ищу подработку</h3>
                <p className="text-muted-foreground">
                  Найду смены рядом с собой
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleRoleSelect("employer")}
            className="w-full rounded-3xl border-2 border-transparent bg-card p-8 transition-all active:scale-98 hover:border-primary"
          >
            <div className="flex flex-col items-center text-center">
              <img src="/ya-ishchu-sotrudnikov.svg" alt="Я ищу сотрудников" className="mb-6 h-32 w-32 object-contain" />
              <div>
                <h3 className="text-xl mb-1">Я ищу сотрудников</h3>
                <p className="text-muted-foreground">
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
