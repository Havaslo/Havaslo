import { Outlet } from "react-router-dom";

export function RootLayout() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto min-h-dvh w-full max-w-[393px] bg-card text-foreground shadow-2xl shadow-slate-200/60 dark:shadow-black/30 md:min-h-screen md:overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
