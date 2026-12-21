import { createContext, useContext, useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import { btnGhost } from "../ui";

// Global "feedback" for the whole app (same idea as AuthContext):
//   toast("Leçon terminée")                -> small message at the bottom right for 3 seconds
//   await confirm("Supprimer ce cours ?")  -> our own popup, answers true or false
const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null); // { message, confirmText, resolve } or null
  const nextId = useRef(0);

  const toast = (message, type = "success") => {
    const id = ++nextId.current;
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3000);
  };

  // a Promise: the code that calls confirm() waits until the user clicks a button
  const confirm = (message, confirmText = "Supprimer") =>
    new Promise((resolve) => setDialog({ message, confirmText, resolve }));

  const close = (answer) => {
    dialog.resolve(answer);
    setDialog(null);
  };

  // the Escape key closes the popup (= Annuler)
  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => e.key === "Escape" && close(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog]);

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      {/* toasts, bottom right. "starting:" = the style just before it appears (it slides up from below) */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id}
            className="pointer-events-auto flex items-center gap-3 rounded-lg bg-white px-4 py-3 text-sm font-medium text-midnight shadow-xl transition-[opacity,transform] duration-400 starting:translate-y-full starting:opacity-0">
            <span className={`grid size-6 place-items-center rounded-full ${t.type === "error" ? "bg-rose-100 text-rose-600" : "bg-lime-400 text-midnight"}`}>
              <Icon name={t.type === "error" ? "x" : "check"} className="size-3.5" />
            </span>
            {t.message}
          </div>
        ))}
      </div>

      {/* confirm popup, centered. Clicking the dark background = Annuler */}
      {dialog && (
        <div onClick={() => close(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-midnight/70 p-4 transition-opacity duration-200 starting:opacity-0">
          <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl bg-white p-6 text-midnight shadow-2xl transition-[opacity,transform] duration-200 ease-out starting:scale-95 starting:opacity-0">
            <div className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-600">
                <Icon name="trash" />
              </span>
              <div>
                <h2 className="font-semibold">Êtes-vous sûr ?</h2>
                <p className="mt-1 text-sm text-neutral-600">{dialog.message}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button autoFocus onClick={() => close(false)} className={btnGhost}>Annuler</button>
              <button onClick={() => close(true)}
                className="inline-flex items-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-rose-500 active:scale-[0.97]">
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

export const useFeedback = () => useContext(FeedbackContext);
