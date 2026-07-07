import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

type EmployerPageHeaderProps = {
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  badge?: ReactNode;
  bottomSlot?: ReactNode;
};

export function EmployerPageHeader({ title, subtitle, rightSlot, badge, bottomSlot }: EmployerPageHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="border-b border-black/8 bg-white px-6 pt-6 pb-4">
      <div className="flex items-start gap-3 mb-4">
        <button
          onClick={() => navigate(-1)}
          className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted"
          aria-label="Назад"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl">{title}</h1>
              {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {badge}
              {rightSlot}
            </div>
          </div>
        </div>
      </div>
      {bottomSlot ? <div>{bottomSlot}</div> : null}
    </div>
  );
}