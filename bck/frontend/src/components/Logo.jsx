import Icon from "./Icon";

// The app logo: a graduation cap in a lime square + the name
export default function Logo({ dark = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-lg bg-lime-400 text-midnight">
        <Icon name="cap" className="size-4.5" />
      </span>
      <span className={`text-base font-semibold tracking-tight ${dark ? "text-midnight" : "text-white"}`}>EduSpace</span>
    </div>
  );
}
