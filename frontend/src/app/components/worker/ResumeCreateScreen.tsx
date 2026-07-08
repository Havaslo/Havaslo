import { FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Eye, Briefcase, Sparkles, MapPin, ShieldCheck, Plus, X, ChevronDown } from "lucide-react";
import { getResumeById, upsertResume } from "../../lib/resumes";

const roleOptions = ["Бариста", "Официант", "Курьер", "Сотрудник склада", "Промоутер", "Администратор"];

const experienceOptions = ["Без опыта", "До 6 месяцев", "1–2 года", "3+ года"];

const permissionOptions = ["Готов к ночным сменам", "Совершеннолетний"];
const parentPermissionOption = "Есть разрешение от родителей";

type VisibilityStatus = "Основное" | "Черновик";

export function ResumeCreateScreen() {
  const navigate = useNavigate();
  const params = useParams();
  const editingResumeId = params.id ? Number(params.id) : null;
  const isEditMode = editingResumeId !== null && !Number.isNaN(editingResumeId);
  const existingResume = isEditMode && editingResumeId !== null ? getResumeById(editingResumeId) : null;

  document.title = isEditMode ? "GIGO - Edit Resume" : "GIGO - Create Resume";

  const [title, setTitle] = useState("");
  const [visibility, setVisibility] = useState<VisibilityStatus>("Основное");
  const [role, setRole] = useState("Бариста");
  const [about, setAbout] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>(["Работа с кассой", "Общение с гостями"]);
  const [experience, setExperience] = useState("1–2 года");
  const [area, setArea] = useState("Москва, центр");
  const [permissions, setPermissions] = useState<string[]>(["Совершеннолетний"]);

  useEffect(() => {
    if (!existingResume) {
      return;
    }

    setTitle(existingResume.title);
    setVisibility(existingResume.status);
    setRole(existingResume.role);
    setAbout(existingResume.about);
    setSkills(existingResume.skills);
    setExperience(existingResume.experience);
    setArea(existingResume.area);
    setPermissions(existingResume.permissions);
  }, [existingResume]);

  const canSave = useMemo(() => title.trim().length > 0 && about.trim().length > 0, [title, about]);

  const addSkill = () => {
    const value = skillInput.trim();
    if (!value || skills.includes(value)) return;
    setSkills((current) => [...current, value]);
    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    setSkills((current) => current.filter((item) => item !== skill));
  };

  const togglePermission = (permission: string) => {
    setPermissions((current) => {
      if (permission === "Совершеннолетний") {
        const isSelected = current.includes(permission);

        if (isSelected) {
          return current.filter((item) => item !== permission);
        }

        return [...current.filter((item) => item !== parentPermissionOption), permission];
      }

      return current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission];
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!canSave) {
      return;
    }

    const createdResume = {
      id: existingResume?.id ?? Date.now(),
      title: title.trim(),
      updatedAt: "Только что",
      status: visibility,
      role,
      about: about.trim(),
      skills,
      experience,
      area: area.trim(),
      permissions,
    };

    upsertResume(createdResume);
    navigate(isEditMode ? `/worker/profile/resumes/${createdResume.id}` : "/worker/profile");
  };

  if (isEditMode && !existingResume) {
    return (
      <div className="h-screen flex flex-col bg-background">
        <div className="bg-card px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl">Редактирование резюме</h1>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 text-center text-muted-foreground">
          Резюме не найдено
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="bg-card px-6 pt-6 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl">{isEditMode ? "Редактировать резюме" : "Создать резюме"}</h1>
            <p className="text-sm text-muted-foreground">
              {isEditMode ? "Обновите информацию для откликов на смены" : "Заполните карточку для откликов на смены"}
            </p>
          </div>
        </div>
      </div>

      <form id="resume-create-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 pb-28 space-y-6">
        <div className="rounded-3xl border border-border bg-card p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4 text-primary" />
            Основная информация
          </div>

          <label className="block space-y-2">
            <span className="text-sm">Название резюме</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Например: Бариста · утренние смены"
              className="w-full rounded-2xl border border-border bg-muted px-4 py-3 outline-none transition focus:border-primary"
            />
          </label>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Eye className="h-4 w-4 text-primary" />
              Статус видимости
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(["Основное", "Черновик"] as VisibilityStatus[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setVisibility(option)}
                  className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                    visibility === option
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted text-foreground"
                  }`}
                >
                  <div className="font-medium">{option}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {option === "Основное" ? "Будет показано работодателям первым" : "Сохранится для доработки позже"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-2">
            <span className="flex items-center gap-2 text-sm"><Briefcase className="h-4 w-4 text-primary" />Желаемая роль</span>
            <div className="relative">
              <select
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="w-full appearance-none rounded-2xl border border-border bg-muted px-4 py-3 pr-11 outline-none transition focus:border-primary"
              >
                {roleOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </label>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            О вас и навыках
          </div>

          <label className="block space-y-2">
            <span className="text-sm">Краткое описание о себе</span>
            <textarea
              value={about}
              onChange={(event) => setAbout(event.target.value)}
              placeholder="Например: быстро адаптируюсь, люблю работу с людьми, умею держать темп в часы пик"
              rows={5}
              className="w-full rounded-2xl border border-border bg-muted px-4 py-3 outline-none transition focus:border-primary"
            />
          </label>

          <div className="space-y-3">
            <span className="text-sm">Ключевые навыки</span>
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                placeholder="Добавить навык"
                className="flex-1 rounded-2xl border border-border bg-muted px-4 py-3 outline-none transition focus:border-primary"
              />
              <button
                type="button"
                onClick={addSkill}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span key={skill} className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-2 text-sm">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)} className="text-muted-foreground">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-sm">Опыт работы</span>
            <div className="grid grid-cols-2 gap-2">
              {experienceOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setExperience(option)}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm transition-all ${
                    experience === option
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted text-foreground"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 text-primary" />
            Локация и разрешения
          </div>

          <label className="block space-y-2">
            <span className="text-sm">Город / район работы</span>
            <input
              value={area}
              onChange={(event) => setArea(event.target.value)}
              placeholder="Например: Москва, Хамовники"
              className="w-full rounded-2xl border border-border bg-muted px-4 py-3 outline-none transition focus:border-primary"
            />
          </label>

          <div className="space-y-2">
            <span className="flex items-center gap-2 text-sm"><ShieldCheck className="h-4 w-4 text-primary" />Разрешения</span>
            <div className="space-y-2">
              {permissionOptions.map((option) => {
                const selected = permissions.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => togglePermission(option)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all ${
                      selected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-muted text-foreground"
                    }`}
                  >
                    <span>{option}</span>
                    <span className={`h-5 w-5 rounded-full border ${selected ? "border-primary bg-primary" : "border-border bg-card"}`} />
                  </button>
                );
              })}
              {!permissions.includes("Совершеннолетний") && (
                <button
                  type="button"
                  onClick={() => togglePermission(parentPermissionOption)}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all ${
                    permissions.includes(parentPermissionOption)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted text-foreground"
                  }`}
                >
                  <span>{parentPermissionOption}</span>
                  <span className={`h-5 w-5 rounded-full border ${permissions.includes(parentPermissionOption) ? "border-primary bg-primary" : "border-border bg-card"}`} />
                </button>
              )}
            </div>
          </div>
        </div>
      </form>

      <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border px-6 py-4">
        <button
          type="submit"
          form="resume-create-form"
          disabled={!canSave}
          className="w-full h-14 rounded-2xl bg-primary text-primary-foreground shadow-lg transition-all disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isEditMode ? "Сохранить изменения" : "Сохранить резюме"}
        </button>
      </div>
    </div>
  );
}