import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, Camera, ImagePlus, Palette } from "lucide-react";

import { EmployerTabBar } from "../shared/EmployerTabBar";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { getEmployerProfile, updateEmployerProfile } from "../../features/employer/api";
import { readCachedEmployerProfile, writeCachedEmployerProfile } from "../../features/employer/profileStorage";
import { uploadImage } from "../../features/uploads/api";
import { getImageUrl } from "../../lib/image";

const defaultAvatar = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=320&q=80";
const defaultCover = "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80";

export function CompanySettingsScreen() {
  document.title = "GIGO - Company Settings";

  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { session } = useAuth();
  const cachedProfile = session ? readCachedEmployerProfile(session.user.id) : null;
  const [avatarPreview, setAvatarPreview] = useState(getImageUrl(cachedProfile?.logo_url, defaultAvatar));
  const [coverPreview, setCoverPreview] = useState(getImageUrl(cachedProfile?.header_url, defaultCover));
  const [companyName, setCompanyName] = useState(cachedProfile?.company_name ?? "");
  const [companyInn, setCompanyInn] = useState(cachedProfile?.inn ?? "");
  const [companyDescription, setCompanyDescription] = useState(cachedProfile?.description ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    let isCancelled = false;

    const loadFreshProfile = async () => {
      try {
        const freshProfile = await getEmployerProfile(session.user.id);
        if (isCancelled) {
          return;
        }

        writeCachedEmployerProfile(freshProfile);
        setAvatarPreview(getImageUrl(freshProfile.logo_url, defaultAvatar));
        setCoverPreview(getImageUrl(freshProfile.header_url, defaultCover));
        setCompanyName(freshProfile.company_name ?? "");
        setCompanyInn(freshProfile.inn ?? "");
        setCompanyDescription(freshProfile.description ?? "");
      } catch {
        if (!isCancelled) {
          setSaveError("Не удалось загрузить актуальные настройки компании");
        }
      }
    };

    void loadFreshProfile();

    return () => {
      isCancelled = true;
    };
  }, [navigate, session]);

  const appearanceSummary = useMemo(() => {
    const avatarChanged = avatarPreview !== defaultAvatar;
    const coverChanged = coverPreview !== defaultCover;

    if (avatarChanged && coverChanged) {
      return "Аватар и шапка обновлены";
    }

    if (avatarChanged) {
      return "Обновлён аватар компании";
    }

    if (coverChanged) {
      return "Обновлена картинка в шапке";
    }

    return "Пока используются стандартные изображения профиля";
  }, [avatarPreview, coverPreview]);

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    type: "avatar" | "cover",
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const localPreviewUrl = URL.createObjectURL(file);

    if (type === "avatar") {
      setAvatarPreview(localPreviewUrl);
      setIsUploadingAvatar(true);
    } else {
      setCoverPreview(localPreviewUrl);
      setIsUploadingCover(true);
    }

    setSaveError(null);

    try {
      const uploaded = await uploadImage(file);
      if (type === "avatar") {
        setAvatarPreview(uploaded.url);
      } else {
        setCoverPreview(uploaded.url);
      }
    } catch {
      if (type === "avatar") {
        setAvatarPreview(getImageUrl(cachedProfile?.logo_url, defaultAvatar));
      } else {
        setCoverPreview(getImageUrl(cachedProfile?.header_url, defaultCover));
      }
      setSaveError("Не удалось загрузить изображение");
    } finally {
      if (type === "avatar") {
        setIsUploadingAvatar(false);
      } else {
        setIsUploadingCover(false);
      }
      event.target.value = "";
      URL.revokeObjectURL(localPreviewUrl);
    }
  };

  const handleSave = async () => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    try {
      setIsSaving(true);
      setSaveError(null);
      const updatedProfile = await updateEmployerProfile(session.user.id, {
        company_name: companyName,
        inn: companyInn,
        description: companyDescription,
        logo_url: avatarPreview,
        header_url: coverPreview,
        photos: (await getEmployerProfile(session.user.id)).photos ?? null,
      });
      writeCachedEmployerProfile(updatedProfile);
      navigate("/employer/profile");
    } catch {
      setSaveError("Не удалось сохранить настройки компании");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 border-b border-border bg-card px-6 pb-4 pt-9">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/employer/profile")}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-xl font-medium leading-tight">Настройки компании</h1>
            <p className="text-sm text-muted-foreground">
              Управляйте внешним видом кабинета компании
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-28">
        <div className="space-y-6 px-6 py-6">
          <div className="overflow-hidden rounded-[28px] border border-border bg-card shadow-none">
            <div className="relative h-40 bg-slate-100">
              <img
                src={coverPreview}
                alt="Обложка профиля компании"
                className="h-full w-full object-cover"
              />
              <label className="absolute bottom-4 right-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-card px-4 py-2 text-sm text-foreground shadow-sm">
                <ImagePlus className="h-4 w-4" />
                {isUploadingCover ? "Загрузка..." : "Сменить шапку"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={isUploadingCover}
                  onChange={(event) => handleImageUpload(event, "cover")}
                />
              </label>
            </div>

            <div className="relative px-6 pb-6 pt-16">
              <div className="absolute -top-12 left-6 h-24 w-24 overflow-hidden rounded-full border-4 border-card bg-card shadow-sm">
                <img
                  src={avatarPreview}
                  alt="Аватар компании"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl">{companyName}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{appearanceSummary}</p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground">
                  <Camera className="h-4 w-4" />
                  {isUploadingAvatar ? "Загрузка..." : "Сменить аватар"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={isUploadingAvatar}
                    onChange={(event) => handleImageUpload(event, "avatar")}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-5 shadow-none">
            <div className="mb-4 flex items-center gap-2">
              <Palette className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg">Внешний вид кабинета</h3>
            </div>

            <div className="space-y-4 text-sm">
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Название компании</span>
                <input
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  className="h-12 w-full rounded-2xl border border-border bg-input-background px-4 outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-muted-foreground">ИНН</span>
                <input
                  value={companyInn}
                  onChange={(event) => setCompanyInn(event.target.value)}
                  className="h-12 w-full rounded-2xl border border-border bg-input-background px-4 outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-muted-foreground">Описание компании</span>
                <textarea
                  value={companyDescription}
                  onChange={(event) => setCompanyDescription(event.target.value)}
                  className="min-h-24 w-full rounded-2xl border border-border bg-input-background px-4 py-3 outline-none"
                />
              </label>

              <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
                <div>
                  <div className="text-sm font-medium">Тема кабинета</div>
                  <div className="text-sm text-muted-foreground">
                    {theme === "dark" ? "Тёмная" : "Светлая"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
                  aria-pressed={theme === "dark"}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${theme === "dark" ? "border-white/10 bg-[#0F172A]" : "border-border bg-muted"}`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full shadow-sm transition-transform ${theme === "dark" ? "translate-x-6 bg-white" : "translate-x-1 bg-card"}`}
                  />
                </button>
              </div>

              <div className="rounded-2xl bg-muted p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Что можно настроить сейчас</span>
                </div>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• фото аватара компании</li>
                  <li>• картинку в шапке профиля</li>
                  <li>• название компании в верхнем блоке</li>
                  <li>• ИНН и описание компании</li>
                </ul>
              </div>

              {saveError && (
                <div className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
                  {saveError}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate("/employer/profile")}
              className="flex-1 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground"
            >
              Назад
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isUploadingAvatar || isUploadingCover}
              className="flex-1 rounded-2xl bg-[#111827] px-4 py-3 text-sm text-white disabled:opacity-60"
            >
              {isSaving ? "Сохраняем..." : "Сохранить изменения"}
            </button>
          </div>
        </div>
      </div>

      <EmployerTabBar />
    </div>
  );
}