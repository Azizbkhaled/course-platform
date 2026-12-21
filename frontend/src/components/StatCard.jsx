import Icon from "./Icon";
import { Skeleton } from "./Skeleton";
import { card } from "../ui";

export default function StatCard({ icon, label, value, hint, loading = false }) {
  return (
    <div className={`${card} p-5`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-neutral-500">{label}</p>
        <span className="grid size-8 place-items-center rounded-lg bg-midnight text-lime-400">
          <Icon name={icon} />
        </span>
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-9 w-20" />
      ) : (
        <p className="tabular mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      )}
      <p className="mt-1 h-4 text-xs text-neutral-400">{hint}</p>
    </div>
  );
}
