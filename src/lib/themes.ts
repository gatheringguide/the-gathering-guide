export type ThemeConfig = {
  id: string;
  name: string;
  gradient: string;
  textColor: string;
  accentColor: string;
  cardBg: string;
  buttonClass: string;
  animation?: string;
};

export const themes: Record<string, ThemeConfig> = {
  confetti: {
    id: "confetti",
    name: "Confetti",
    gradient: "from-yellow-300 via-pink-400 to-purple-500",
    textColor: "text-white",
    accentColor: "#ec4899",
    cardBg: "bg-white/90 backdrop-blur",
    buttonClass: "bg-pink-500 hover:bg-pink-600 text-white",
    animation: "confetti",
  },
  neon: {
    id: "neon",
    name: "Neon Night",
    gradient: "from-violet-900 via-purple-800 to-fuchsia-900",
    textColor: "text-green-300",
    accentColor: "#4ade80",
    cardBg: "bg-black/60 backdrop-blur border border-green-400/30",
    buttonClass: "bg-green-500 hover:bg-green-400 text-black",
    animation: "neon-glow",
  },
  sunset: {
    id: "sunset",
    name: "Golden Sunset",
    gradient: "from-orange-400 via-rose-400 to-purple-500",
    textColor: "text-white",
    accentColor: "#fb923c",
    cardBg: "bg-white/85 backdrop-blur",
    buttonClass: "bg-orange-500 hover:bg-orange-600 text-white",
    animation: "sunset-shimmer",
  },
  ocean: {
    id: "ocean",
    name: "Ocean Waves",
    gradient: "from-cyan-500 via-blue-500 to-indigo-600",
    textColor: "text-white",
    accentColor: "#06b6d4",
    cardBg: "bg-white/90 backdrop-blur",
    buttonClass: "bg-cyan-500 hover:bg-cyan-600 text-white",
    animation: "wave",
  },
  midnight: {
    id: "midnight",
    name: "Midnight",
    gradient: "from-gray-900 via-slate-800 to-gray-900",
    textColor: "text-slate-200",
    accentColor: "#94a3b8",
    cardBg: "bg-slate-800/80 backdrop-blur border border-slate-700",
    buttonClass: "bg-slate-600 hover:bg-slate-500 text-white",
  },
  garden: {
    id: "garden",
    name: "Garden Party",
    gradient: "from-green-400 via-emerald-400 to-teal-500",
    textColor: "text-white",
    accentColor: "#34d399",
    cardBg: "bg-white/90 backdrop-blur",
    buttonClass: "bg-emerald-500 hover:bg-emerald-600 text-white",
    animation: "float",
  },
  retro: {
    id: "retro",
    name: "Retro Pop",
    gradient: "from-amber-400 via-red-400 to-pink-500",
    textColor: "text-white",
    accentColor: "#f59e0b",
    cardBg: "bg-white/90 backdrop-blur",
    buttonClass: "bg-red-500 hover:bg-red-600 text-white",
    animation: "retro-pulse",
  },
  lavender: {
    id: "lavender",
    name: "Lavender Dream",
    gradient: "from-purple-300 via-violet-300 to-pink-300",
    textColor: "text-purple-900",
    accentColor: "#a78bfa",
    cardBg: "bg-white/90 backdrop-blur",
    buttonClass: "bg-violet-500 hover:bg-violet-600 text-white",
  },
  fire: {
    id: "fire",
    name: "Fire",
    gradient: "from-red-600 via-orange-500 to-yellow-400",
    textColor: "text-white",
    accentColor: "#ef4444",
    cardBg: "bg-black/50 backdrop-blur border border-orange-400/30",
    buttonClass: "bg-red-600 hover:bg-red-500 text-white",
    animation: "fire-flicker",
  },
  minimal: {
    id: "minimal",
    name: "Clean & Minimal",
    gradient: "from-gray-50 via-white to-gray-100",
    textColor: "text-gray-900",
    accentColor: "#111827",
    cardBg: "bg-white border border-gray-200",
    buttonClass: "bg-gray-900 hover:bg-gray-800 text-white",
  },
};

export function getTheme(themeId: string): ThemeConfig {
  return themes[themeId] || themes.confetti;
}

export const themeList = Object.values(themes);
