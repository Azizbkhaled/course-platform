import { card } from "../ui";

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-md bg-neutral-200 ${className}`} />;
}

export function SkeletonCards({ count = 3 }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`${card} space-y-4 p-4`}>
          <Skeleton className="h-24 rounded-lg" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-9 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ count = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`${card} flex items-center gap-4 p-4`}>
          <Skeleton className="size-9 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonCourseHeader() {
  return (
    <div className={`${card} grid gap-6 p-6 md:grid-cols-[16rem_1fr]`}>
      <Skeleton className="h-40 rounded-lg" />
      <div className="space-y-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}
