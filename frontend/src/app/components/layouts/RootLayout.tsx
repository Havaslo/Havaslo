import { Outlet } from "react-router-dom";

export function RootLayout() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto h-screen max-w-[393px] overflow-hidden bg-card text-foreground shadow-2xl shadow-slate-200/60 dark:shadow-black/30">
        <Outlet />
      </div>
    </div>
  );
}
