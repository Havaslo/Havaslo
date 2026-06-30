import { Outlet } from "react-router-dom";

export function RootLayout() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[393px] h-screen bg-white shadow-2xl overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
