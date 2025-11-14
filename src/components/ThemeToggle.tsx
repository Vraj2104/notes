import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/useTheme";
import { MoonStar, SunMedium } from "lucide-react";

export const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      className={`relative h-11 w-11 rounded-full border border-border/60 bg-background/80
        shadow-[0_12px_24px_-18px_rgba(15,23,42,0.65)]
        backdrop-blur hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-primary/50
        transition-all duration-300
        ${isDark ? "border-primary/80 shadow-[0_0_24px_0_rgb(68,140,242,0.25)]" : "border-indigo-200"}`}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <span className="sr-only">
        {isDark ? "Activate light mode" : "Activate dark mode"}
      </span>
      <span
        className={`inline-block transition-[transform,filter,opacity] duration-400 ease-elastic
          ${isDark ? "animate-sun-glow" : "animate-none"}`}
        style={{
          transform: isDark ? "scale(1.15) rotate(0deg)" : "scale(1) rotate(180deg)",
          opacity: isDark ? 1 : 0.72,
          filter: isDark ? "drop-shadow(0 0 12px #fae29a55)" : "none",
        }}
      >
        {isDark ? (
          <SunMedium className="h-5 w-5 text-yellow-400 drop-shadow-md" />
        ) : (
          <MoonStar className="h-5 w-5 text-indigo-500 drop-shadow-md" />
        )}
      </span>
    </Button>
  );
};

// Add this to global CSS (src/index.css):
/*
@keyframes sun-glow {
  0%, 100% {
    filter: drop-shadow(0 0 8px #fae29a88);
  }
  50% {
    filter: drop-shadow(0 0 18px #ffdd998c);
  }
}
.animate-sun-glow {
  animation: sun-glow 2s infinite cubic-bezier(.26,1.48,.66,1.37);
}
*/

