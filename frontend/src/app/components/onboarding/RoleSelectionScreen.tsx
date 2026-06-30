import { useNavigate } from "react-router-dom";
import { Briefcase, Users, ArrowLeft } from "lucide-react";

export function RoleSelectionScreen() {
  document.title = "GIGO - Role Selection";

  const navigate = useNavigate();

  const handleRoleSelect = (role: "worker" | "employer") => {
    localStorage.setItem("userRole", role);
    navigate("/auth");
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-background to-muted">
      <div className="p-6">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center px-8">
        <div className="mb-16 text-center">
          <div className="text-5xl mb-6">👋</div>
          <h1 className="text-3xl mb-3">Кто вы?</h1>
          <p className="text-muted-foreground text-lg">
            Выберите роль для начала работы
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => handleRoleSelect("worker")}
            className="w-full p-8 bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all active:scale-98 border-2 border-transparent hover:border-primary"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF8533] flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-8 h-8 text-white" strokeWidth={2} />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-xl mb-1">Я ищу подработку</h3>
                <p className="text-muted-foreground">
                  Найду смены рядом с собой
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleRoleSelect("employer")}
            className="w-full p-8 bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all active:scale-98 border-2 border-transparent hover:border-primary"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#334155] flex items-center justify-center flex-shrink-0">
                <Users className="w-8 h-8 text-white" strokeWidth={2} />
              </div>
              <div className="flex-1 text-left">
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
  );
}
