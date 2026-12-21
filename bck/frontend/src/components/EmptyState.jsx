import Icon from "./Icon";

// shown when a list is empty (on the black background)
export default function EmptyState({ icon = "inbox", text, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-white/15 p-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-white/5 text-lime-400">
        <Icon name={icon} className="size-5" />
      </span>
      <p className="text-sm text-white/60">{text}</p>
      {children}
    </div>
  );
}
