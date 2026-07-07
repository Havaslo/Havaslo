import { ChangeEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, Moon, Sun, User } from "lucide-react";

import { TabBar } from "../shared/TabBar";
import { useTheme } from "../../contexts/ThemeContext";

const defaultAvatar = "👤";

export function WorkerSettingsScreen() {
  document.title = "GIGO - Настройки профиля";

  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const handleAvatarUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarPreview(URL.createObjectURL(file));
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 border-b border-border bg-card px-6 pb-4 pt-9">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/worker/profile")}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-xl font-medium leading-tight">Настройки</h1>
            <p className="text-sm text-muted-foreground">Управляйте профилем и темой кабинета</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        <div className="space-y-6 px-6 py-6">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
            <div className="mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg">Фото профиля</h3>
            </div>

            <div className="space-y-4 rounded-2xl bg-muted p-4">
              <div className="flex flex-col items-start gap-4">
                {theme === "dark" && (
                  <div className="w-full overflow-hidden rounded-2xl border border-border/60 bg-[#111827]">
                    <img
                      src="/role-selection-worker.svg"
                      alt="Изображение профиля работника"
                      className="h-32 w-full object-cover object-top"
                    />
                  </div>
                )}
                <div>
                  <div className="text-sm font-medium">Аватар профиля</div>
                  <div className="text-sm text-muted-foreground">Можно загрузить новое фото</div>
                </div>
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-card text-3xl">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Аватар профиля" className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <span>{defaultAvatar}</span>
                  )}
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground">
                <Camera className="h-4 w-4" />
                Сменить
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </label>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
            <div className="flex items-center justify-between rounded-2xl bg-muted p-4">
              <div>
                <div className="text-sm font-medium">Тема кабинета</div>
                <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  <span>{theme === "dark" ? "Тёмная" : "Светлая"}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
                aria-pressed={theme === "dark"}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${theme === "dark" ? "bg-[#111827]" : "bg-muted-foreground/30"}`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${theme === "dark" ? "translate-x-6" : "translate-x-1"}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <TabBar />
    </div>
  );
}