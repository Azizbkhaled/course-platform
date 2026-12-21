import { levelValue } from "../ui";

// "Intermédiaire" + 3 small bars, 2 of them filled
export default function LevelBadge({ niveau }) {
  const n = levelValue(niveau);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`w-0.75 rounded-sm ${i <= n ? "bg-midnight" : "bg-neutral-300"}`}
            style={{ height: 4 + i * 2 }} />
        ))}
      </span>
      {niveau}
    </span>
  );
}
