// a bar filled from 0 to 100 % (no animation: it's data, it should show the real value at once)
export default function ProgressBar({ value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
        <div className="h-full rounded-full bg-lime-500" style={{ width: `${value}%` }} />
      </div>
      <span className="tabular w-10 text-right text-xs font-semibold text-midnight">{value}%</span>
    </div>
  );
}
