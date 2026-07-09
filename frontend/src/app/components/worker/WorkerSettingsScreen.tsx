import { ChangeEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, LoaderCircle, Moon, Sun, User } from "lucide-react";

import { TabBar } from "../shared/TabBar";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { getWorkerProfile, updateWorkerProfile } from "../../features/worker/api";
import { uploadImage } from "../../features/uploads/api";
import { getImageUrl } from "../../lib/image";

const defaultAvatar = "👤";

function formatBirthDateFromAge(age: string) {
  const parsedAge = Number(age);
  if (!Number.isFinite(parsedAge) || parsedAge < 14 || parsedAge > 80) {
    return null;
  }

  const now = new Date();
  const birthDate = new Date(now.getFullYear() - parsedAge, now.getMonth(), now.getDate());
  return birthDate.toISOString().slice(0, 10);
}

function getAgeFromBirthDate(value: string | null) {
  if (!value) {
    return "";
  }

  const birthDate = new Date(value);
  if (Number.isNaN(birthDate.getTime())) {
    return "";
  }

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  const dayDiff = today.getDate() - birthDate.getDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age -= 1;
  }

  return age > 0 ? String(age) : "";
}

export function WorkerSettingsScreen() {
  document.title = "GIGO - Настройки профиля";

  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { session } = useAuth();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    age: "",
    gender: "Мужской",
    guardianFullName: "",
    guardianPhone: "",
  });
  const [savedMessage, setSavedMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const isUnderage = Number(profileForm.age) > 0 && Number(profileForm.age) < 18;

  useEffect(() => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    let isCancelled = false;

    const loadProfile = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const profile = await getWorkerProfile(session.user.id);
        if (isCancelled) {
          return;
        }

        setProfileForm((current) => ({
          ...current,
          firstName: profile.first_name,
          lastName: profile.last_name,
          age: getAgeFromBirthDate(profile.birth_date),
        }));
        setAvatarUrl(profile.avatar_url);
      } catch {
        if (!isCancelled) {
          setErrorMessage("Не удалось загрузить данные профиля");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      isCancelled = true;
    };
  }, [navigate, session]);

  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    if (avatarPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }

    setAvatarPreview(previewUrl);
    setSavedMessage("");
    setErrorMessage("");
    setIsUploadingAvatar(true);

    try {
      const uploaded = await uploadImage(file);
      setAvatarUrl(uploaded.url);
      setSavedMessage("Фото обновлено");
    } catch {
      setAvatarPreview(null);
      setErrorMessage("Не удалось загрузить фото");
    } finally {
      setIsUploadingAvatar(false);
      event.target.value = "";
    }
  };

  const handleProfileFieldChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;
    setSavedMessage("");
    setErrorMessage("");
    setProfileForm((current) => ({
      ...current,
      [name]: name === "age" ? value.replace(/\D/g, "").slice(0, 2) : value,
    }));
  };

  const handleSaveProfile = async () => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    const birthDate = formatBirthDateFromAge(profileForm.age);
    if (!birthDate || !profileForm.firstName.trim() || !profileForm.lastName.trim()) {
      setSavedMessage("");
      setErrorMessage("Проверьте имя, фамилию и возраст");
      return;
    }

    try {
      setIsSaving(true);
      setSavedMessage("");
      setErrorMessage("");
      await updateWorkerProfile(session.user.id, {
        first_name: profileForm.firstName.trim(),
        last_name: profileForm.lastName.trim(),
        birth_date: birthDate,
        avatar_url: avatarUrl,
      });
      setSavedMessage("Изменения сохранены");
    } catch {
      setErrorMessage("Не удалось сохранить изменения");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Загружаем настройки...</div>;
  }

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
              <h3 className="text-lg">Личная информация</h3>
            </div>

            <div className="space-y-4 rounded-2xl bg-muted p-4">
              <div className="space-y-2">
                <label htmlFor="firstName" className="text-sm font-medium text-foreground">
                  Имя
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={profileForm.firstName}
                  onChange={handleProfileFieldChange}
                  className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition-colors focus:border-[#FF6B00]"
                  placeholder="Введите имя"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="lastName" className="text-sm font-medium text-foreground">
                  Фамилия
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={profileForm.lastName}
                  onChange={handleProfileFieldChange}
                  className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition-colors focus:border-[#FF6B00]"
                  placeholder="Введите фамилию"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label htmlFor="age" className="text-sm font-medium text-foreground">
                    Возраст
                  </label>
                  <input
                    id="age"
                    name="age"
                    type="text"
                    inputMode="numeric"
                    value={profileForm.age}
                    onChange={handleProfileFieldChange}
                    className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition-colors focus:border-[#FF6B00]"
                    placeholder="18"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="gender" className="text-sm font-medium text-foreground">
                    Пол
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={profileForm.gender}
                    onChange={handleProfileFieldChange}
                    className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition-colors focus:border-[#FF6B00]"
                  >
                    <option value="Мужской">Мужской</option>
                    <option value="Женский">Женский</option>
                  </select>
                </div>
              </div>

              {isUnderage && (
                <div className="space-y-4 rounded-2xl border border-amber-300/50 bg-amber-50/70 p-4 dark:border-amber-500/20 dark:bg-amber-500/10">
                  <div>
                    <div className="text-sm font-medium text-foreground">Данные опекуна</div>
                    <div className="text-xs text-muted-foreground">
                      Для пользователей младше 18 лет нужны контакты опекуна.
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="guardianFullName" className="text-sm font-medium text-foreground">
                      ФИО опекуна
                    </label>
                    <input
                      id="guardianFullName"
                      name="guardianFullName"
                      type="text"
                      value={profileForm.guardianFullName}
                      onChange={handleProfileFieldChange}
                      className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition-colors focus:border-[#FF6B00]"
                      placeholder="Введите ФИО опекуна"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="guardianPhone" className="text-sm font-medium text-foreground">
                      Номер опекуна
                    </label>
                    <input
                      id="guardianPhone"
                      name="guardianPhone"
                      type="tel"
                      value={profileForm.guardianPhone}
                      onChange={handleProfileFieldChange}
                      className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none transition-colors focus:border-[#FF6B00]"
                      placeholder="+7 (___) ___-__-__"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={isSaving || isUploadingAvatar}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#FF6B00] px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                  {isSaving ? "Сохраняем..." : "Сохранить изменения"}
                </button>
                {errorMessage && (
                  <div className="text-center text-sm text-red-600">{errorMessage}</div>
                )}
                {savedMessage && (
                  <div className="text-center text-sm text-green-600">{savedMessage}</div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
            <div className="mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg">Фото профиля</h3>
            </div>

            <div className="space-y-4 rounded-2xl bg-muted p-4">
              <div className="flex flex-col items-start gap-4">
                <div>
                  <div className="text-sm font-medium">Аватар профиля</div>
                  <div className="text-sm text-muted-foreground">Можно загрузить новое фото</div>
                </div>
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-card text-3xl">
                  {avatarPreview || avatarUrl ? (
                    <img src={getImageUrl(avatarPreview ?? avatarUrl, "")} alt="Аватар профиля" className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <span>{defaultAvatar}</span>
                  )}
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground">
                <Camera className="h-4 w-4" />
                {isUploadingAvatar ? "Загрузка..." : "Сменить"}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={isUploadingAvatar} />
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