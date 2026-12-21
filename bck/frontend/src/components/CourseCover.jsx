import Icon from "./Icon";
import { categoryIcon } from "../ui";

// black banner with the category icon in lime, at the top of a course card
export default function CourseCover({ categorie, size = "md" }) {
  const big = size === "lg";
  return (
    <div className={`relative ${big ? "h-40" : "h-24"} overflow-hidden rounded-lg bg-midnight text-white`}>
      {/* a light dot pattern, drawn with CSS */}
      <div className="absolute inset-0 bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-size-[16px_16px] opacity-10" />
      <Icon name={categoryIcon(categorie)} className={`absolute text-lime-400 ${big ? "bottom-4 left-4 size-10" : "bottom-3 left-3 size-7"}`} />
      <span className="absolute right-3 top-3 rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium">{categorie}</span>
    </div>
  );
}
