import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, LoaderCircle, UserRound } from "lucide-react";

import { useAuth } from "@/app/contexts/AuthContext";
import { getWorkerProfile, updateWorkerProfile } from "@/app/features/worker/api";
import { uploadImage } from "@/app/features/uploads/api";
import { getImageUrl } from "@/app/lib/image";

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

export function WorkerProfileSetupScreen() {
  document.title = "GIGO - Заполнение профиля работника";

  const navigate = useNavigate();
  const { session, setSession } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [age, setAge] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    if (session.activeRole !== "worker") {
      navigate("/employer/dashboard", { replace: true });
      return;
    }

    let isCancelled = false;

    const loadProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const profile = await getWorkerProfile(session.user.id);
        if (isCancelled) {
          return;
        }

        const hasCompletedProfile = Boolean(
          profile.first_name.trim() && profile.last_name.trim() && profile.birth_date && profile.avatar_url,
        );

        if (hasCompletedProfile) {
          setSession({
            ...session,
            requiresProfileSetup: false,
          });
          navigate("/worker/home", { replace: true });
          return;
        }

        setFirstName(profile.first_name);
        setLastName(profile.last_name);
        setAge(getAgeFromBirthDate(profile.birth_date));
        setAvatarUrl(profile.avatar_url);
      } catch {
        if (!isCancelled) {
          setError("Не удалось подготовить профиль работника");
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
  }, [navigate, session, setSession]);

  const isSubmitDisabled = useMemo(() => {
    const normalizedAge = Number(age);
    return (
      firstName.trim().length === 0 ||
      lastName.trim().length === 0 ||
      !Number.isFinite(normalizedAge) ||
      normalizedAge < 14 ||
      normalizedAge > 80 ||
      !avatarUrl ||
      isSaving ||
      isUploadingPhoto
    );
  }, [age, avatarUrl, firstName, isSaving, isUploadingPhoto, lastName]);

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarUrl(previewUrl);
    setIsUploadingPhoto(true);
    setError(null);

    try {
      const uploaded = await uploadImage(file);
      setAvatarUrl(uploaded.url);
    } catch {
      setAvatarUrl(null);
      setError("Не удалось загрузить фото профиля");
    } finally {
      setIsUploadingPhoto(false);
      event.target.value = "";
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    const birthDate = formatBirthDateFromAge(age);
    if (!birthDate) {
      setError("Укажите корректный возраст от 14 до 80 лет");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      await updateWorkerProfile(session.user.id, {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        birth_date: birthDate,
        avatar_url: avatarUrl,
      });

      setSession({
        ...session,
        requiresProfileSetup: false,
      });

      navigate("/worker/home", { replace: true });
    } catch {
      setError("Не удалось сохранить профиль работника");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Подготавливаем профиль работника...</div>;
  }

  return (
    <div className="min-h-screen bg-background px-6 py-6 pb-0">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col rounded-[32px] border border-border bg-card p-6 pb-0 shadow-none">
        <div>
          <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-full bg-[#FF6B00]/12">
            <UserRound className="h-8 w-8 text-[#FF6B00]" />
          </div>

          <h1 className="text-2xl leading-tight">Заполните профиль работника</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            После первого входа добавьте основные данные, чтобы откликаться на смены и показываться работодателям.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-1 flex-col">
          <div className="space-y-5 pb-32">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
              {avatarUrl ? (
                <img src={getImageUrl(avatarUrl)} alt="Фото работника" className="h-full w-full object-cover" />
              ) : (
                <UserRound className="h-10 w-10 text-muted-foreground" />
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground">
              <Camera className="h-4 w-4" />
              {isUploadingPhoto ? "Загрузка..." : "Загрузить фото"}
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Имя</span>
            <input
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="Например, Анна"
              className="h-12 w-full rounded-2xl border border-border bg-input-background px-4 outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Фамилия</span>
            <input
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              placeholder="Например, Иванова"
              className="h-12 w-full rounded-2xl border border-border bg-input-background px-4 outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Возраст</span>
            <input
              value={age}
              onChange={(event) => setAge(event.target.value.replace(/\D/g, "").slice(0, 2))}
              placeholder="Например, 24"
              inputMode="numeric"
              className="h-12 w-full rounded-2xl border border-border bg-input-background px-4 outline-none"
            />
          </label>

          {error ? <div className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">{error}</div> : null}
          </div>

          <div className="sticky bottom-0 mt-auto -mx-6 border-t border-border bg-white px-6 pb-6 pt-4">
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#FF6B00] px-4 text-sm text-white disabled:bg-[#111827] disabled:opacity-60"
            >
              {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
              {isSaving ? "Сохраняем..." : "Продолжить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}