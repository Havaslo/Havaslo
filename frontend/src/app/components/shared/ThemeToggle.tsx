import { Moon, Sun } from "lucide-react";

import { useTheme } from "../../contexts/ThemeContext";

type ThemeToggleProps = {
  label?: string;
};

export function ThemeToggle({ label = "Тема" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
      aria-label={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </span>
      <span className="text-left leading-tight">
        <span className="block text-xs text-muted-foreground">{label}</span>
        <span className="block">{isDark ? "Тёмная" : "Светлая"}</span>
      </span>
    </button>
  );
}