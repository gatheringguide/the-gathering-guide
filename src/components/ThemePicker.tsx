"use client";

import { themeList, type ThemeConfig } from "@/lib/themes";

export default function ThemePicker({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
      {themeList.map((theme: ThemeConfig) => (
        <button
          key={theme.id}
          type="button"
          onClick={() => onSelect(theme.id)}
          className={`relative rounded-xl p-3 h-20 bg-gradient-to-br ${theme.gradient} transition-all ${
            selected === theme.id
              ? "ring-4 ring-purple-500 ring-offset-2 scale-105"
              : "hover:scale-105"
          }`}
        >
          <span
            className={`text-xs font-semibold ${theme.textColor} drop-shadow`}
          >
            {theme.name}
          </span>
        </button>
      ))}
    </div>
  );
}
