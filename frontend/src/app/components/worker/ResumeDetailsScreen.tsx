import { ArrowLeft, Briefcase, Eye, FilePenLine, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getResumeById } from "../../lib/resumes";

export function ResumeDetailsScreen() {
  document.title = "GIGO - Resume Details";

  const navigate = useNavigate();
  const params = useParams();
  const resumeId = Number(params.id);
  const resume = Number.isNaN(resumeId) ? null : getResumeById(resumeId);

  if (!resume) {
    return (
      <div className="h-screen flex flex-col bg-background">
        <div className="bg-card px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl">Резюме</h1>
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
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl">Просмотр резюме</h1>
            <p className="text-sm text-muted-foreground">{resume.updatedAt}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 pb-28">
        <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl">{resume.title}</h2>
              <p className="mt-1 text-muted-foreground">{resume.role}</p>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">{resume.status}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-muted p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground"><Eye className="h-4 w-4" />Статус</div>
              <div className="mt-2 text-base">{resume.status}</div>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground"><Briefcase className="h-4 w-4" />Опыт</div>
              <div className="mt-2 text-base">{resume.experience}</div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Описание и навыки
          </div>
          <p className="leading-relaxed text-foreground">{resume.about}</p>
          <div className="flex flex-wrap gap-2">
            {resume.skills.map((skill) => (
              <span key={skill} className="rounded-full bg-muted px-3 py-2 text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 text-primary" />
            Локация
          </div>
          <div className="text-base">{resume.area}</div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Разрешения
          </div>
          <div className="space-y-2">
            {resume.permissions.map((permission) => (
              <div key={permission} className="rounded-2xl bg-muted px-4 py-3 text-sm">
                {permission}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 border-t border-border bg-card px-6 py-4">
        <button
          onClick={() => navigate(`/worker/profile/resumes/${resume.id}/edit`)}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-primary-foreground shadow-lg"
        >
          <FilePenLine className="h-4 w-4" />
          Редактировать
        </button>
      </div>
    </div>
  );
}