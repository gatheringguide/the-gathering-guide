import type { ThemeConfig } from "@/lib/themes";

export default function RSVPSummary({
  goingCount,
  maybeCount,
  theme,
}: {
  goingCount: number;
  maybeCount: number;
  theme: ThemeConfig;
}) {
  if (goingCount === 0 && maybeCount === 0) return null;

  return (
    <div className="flex gap-3 justify-center mb-6">
      {goingCount > 0 && (
        <span className={`${theme.cardBg} px-4 py-2 rounded-full text-sm font-semibold text-green-700`}>
          {goingCount} going
        </span>
      )}
      {maybeCount > 0 && (
        <span className={`${theme.cardBg} px-4 py-2 rounded-full text-sm font-semibold text-yellow-700`}>
          {maybeCount} maybe
        </span>
      )}
    </div>
  );
}
