import { useState } from "react";
import { btn, btnGhost, card, input, label, alertError } from "../ui";

const CATEGORIES = ["Web", "Design", "Base de données", "Data", "Mobile", "IA", "DevOps", "Général"];

// the same form is used to CREATE a course (initial empty) and to EDIT one (initial = the course)
export default function CourseForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    titre: initial?.titre || "",
    description: initial?.description || "",
    niveau: initial?.niveau || "Débutant",
    categorie: initial?.categorie || "Web",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await onSave(form); // the parent page decides: POST (new) or PUT (edit)
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`${card} space-y-4 p-6`}>
      <h3 className="text-base font-semibold">{initial?._id ? "Modifier le cours" : "Nouveau cours"}</h3>
      {error && <p className={alertError}>{error}</p>}
      <label className="block">
        <span className={label}>Titre</span>
        <input name="titre" placeholder="Ex. React pour débutants" value={form.titre} onChange={handleChange} className={input} required />
      </label>
      <label className="block">
        <span className={label}>Description</span>
        <textarea name="description" placeholder="Ce que les étudiants vont apprendre" value={form.description}
          onChange={handleChange} className={input} rows={3} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Niveau</span>
          <select name="niveau" value={form.niveau} onChange={handleChange} className={input}>
            <option>Débutant</option>
            <option>Intermédiaire</option>
            <option>Avancé</option>
          </select>
        </label>
        <label className="block">
          <span className={label}>Catégorie</span>
          <select name="categorie" value={form.categorie} onChange={handleChange} className={input}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <div className="flex justify-end gap-2 border-t border-neutral-100 pt-4">
        <button type="button" onClick={onCancel} className={btnGhost}>Annuler</button>
        <button className={btn}>Enregistrer</button>
      </div>
    </form>
  );
}
