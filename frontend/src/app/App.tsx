import { RouterProvider } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { router } from "./routes";
import { ThemeProvider } from "./contexts/ThemeContext";

export default function App() {
  return (
    <ThemeProvider>
      <Toaster richColors position="top-center" />
      <RouterProvider
        router={router}
        fallbackElement={
          <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 text-center">
            <div>
              <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-border border-t-primary" />
              <p className="text-sm text-muted-foreground">Загружаем GIGO…</p>
            </div>
          </div>
        }
      />
    </ThemeProvider>
  );
}