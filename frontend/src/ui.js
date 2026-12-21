export const btn =
  "inline-flex select-none items-center justify-center gap-2 rounded-lg bg-lime-400 px-4 py-2 text-sm font-semibold " +
  "text-midnight transition-[background-color,transform] duration-150 ease-out hover:bg-lime-300 " +
  "active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50";

export const btnGhost =
  "inline-flex select-none items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 " +
  "text-sm font-medium text-midnight transition-[background-color,transform] duration-150 ease-out " +
  "hover:bg-neutral-100 active:scale-[0.97]";

export const btnDanger =
  "inline-flex select-none items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 " +
  "text-sm font-medium text-rose-600 transition-[background-color,transform] duration-150 ease-out " +
  "hover:border-rose-200 hover:bg-rose-50 active:scale-[0.97]";

export const input =
  "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-midnight outline-none " +
  "placeholder:text-neutral-400 transition-[border-color,box-shadow] duration-150 focus:border-midnight " +
  "focus:ring-4 focus:ring-lime-400/40 sm:text-sm";

export const label = "mb-1.5 block text-sm font-medium text-neutral-700";

export const card = "rounded-xl bg-white text-midnight";

export const alertError = "rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700";

const CATEGORY_ICONS = {
  Web: "globe",
  Design: "pen",
  "Base de données": "database",
  Data: "chart",
  Mobile: "phone",
  IA: "cpu",
  DevOps: "server",
};
export const categoryIcon = (categorie) => CATEGORY_ICONS[categorie] || "book";

export const levelValue = (niveau) => ({ Débutant: 1, Intermédiaire: 2, Avancé: 3 }[niveau] || 1);

export const noteColor = (note) =>
  note >= 14 ? "text-lime-700" : note >= 10 ? "text-midnight" : "text-rose-600";

export const initials = (nom = "") =>
  nom.split(" ").filter(Boolean).slice(0, 2).map((m) => m[0].toUpperCase()).join("");
