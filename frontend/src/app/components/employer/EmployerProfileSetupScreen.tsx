import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Camera, LoaderCircle } from "lucide-react";

import { useAuth } from "@/app/contexts/AuthContext";
import { getEmployerProfile, updateEmployerProfile } from "@/app/features/employer/api";
import { writeCachedEmployerProfile } from "@/app/features/employer/profileStorage";
import { uploadImage } from "@/app/features/uploads/api";
import { getImageUrl } from "@/app/lib/image";

const defaultLogo = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=320&q=80";

export function EmployerProfileSetupScreen() {
  document.title = "GIGO - Заполнение профиля компании";

  const navigate = useNavigate();
  const { session } = useAuth();
  const [companyName, setCompanyName] = useState("");
  const [inn, setInn] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      navigate("/auth", { replace: true });
      return;
    }

    if (session.activeRole !== "employer") {
      navigate("/worker/home", { replace: true });
      return;
    }

    let isCancelled = false;

    const loadProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const profile = await getEmployerProfile(session.user.id);
        if (isCancelled) {
          return;
        }

        writeCachedEmployerProfile(profile);

        if (profile.company_name.trim() && profile.inn.trim()) {
          navigate("/employer/dashboard", { replace: true });
          return;
        }

        setCompanyName(profile.company_name);
        setInn(profile.inn);
        setLogoUrl(profile.logo_url);
      } catch {
        if (!isCancelled) {
          setError("Не удалось подготовить профиль компании");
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

  const isSubmitDisabled = useMemo(() => {
    return companyName.trim().length === 0 || inn.trim().length < 10 || isSaving || isUploadingLogo;
  }, [companyName, inn, isSaving, isUploadingLogo]);

  const handleLogoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLogoUrl(previewUrl);
    setIsUploadingLogo(true);
    setError(null);

    try {
      const uploaded = await uploadImage(file);
      setLogoUrl(uploaded.url);
    } catch {
      setLogoUrl(null);
      setError("Не удалось загрузить логотип компании");
    } finally {
      setIsUploadingLogo(false);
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

    try {
      setIsSaving(true);
      setError(null);
      const profile = await updateEmployerProfile(session.user.id, {
        company_name: companyName.trim(),
        inn: inn.trim(),
        logo_url: logoUrl,
      });
      writeCachedEmployerProfile(profile);
      navigate("/employer/dashboard", { replace: true });
    } catch {
      setError("Не удалось сохранить профиль компании");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Подготавливаем профиль компании...</div>;
  }

  return (
    <div className="min-h-screen bg-background px-6 py-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-md flex-col justify-between rounded-[32px] border border-border bg-card p-6 shadow-none">
        <div>
          <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-full bg-[#FF6B00]/12">
            <Building2 className="h-8 w-8 text-[#FF6B00]" />
          </div>

          <h1 className="text-3xl leading-tight">Заполните профиль компании</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            После первого входа добавьте основные данные компании, чтобы публиковать смены и выглядеть надёжно для исполнителей.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="flex flex-col items-center gap-3">
            <div className="h-24 w-24 overflow-hidden rounded-full border border-border bg-muted">
              <img src={getImageUrl(logoUrl, defaultLogo)} alt="Логотип компании" className="h-full w-full object-cover" />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground">
              <Camera className="h-4 w-4" />
              {isUploadingLogo ? "Загрузка..." : "Загрузить лого"}
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Название компании</span>
            <input
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              placeholder="Например, Coffee Lab"
              className="h-12 w-full rounded-2xl border border-border bg-input-background px-4 outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">ИНН</span>
            <input
              value={inn}
              onChange={(event) => setInn(event.target.value.replace(/\D/g, "").slice(0, 20))}
              placeholder="10 или 12 цифр"
              inputMode="numeric"
              className="h-12 w-full rounded-2xl border border-border bg-input-background px-4 outline-none"
            />
          </label>

          {error ? <div className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">{error}</div> : null}

          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] px-4 text-sm text-white disabled:opacity-60"
          >
            {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            {isSaving ? "Сохраняем..." : "Продолжить"}
          </button>
        </form>
      </div>
    </div>
  );
}