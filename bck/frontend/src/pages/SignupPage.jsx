import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, dashboardPath } from "../context/AuthContext";
import AuthCard from "../components/AuthCard";
import Icon from "../components/Icon";
import { btn, input, label, alertError } from "../ui";

const roles = [
  { value: "etudiant", icon: "cap", text: "Étudiant" },
  { value: "enseignant", icon: "book", text: "Enseignant" },
];

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: "", email: "", password: "", role: "etudiant" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // one function for all inputs, thanks to the "name" attribute
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await signup(form);
      navigate(dashboardPath(user));
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Créer un compte" subtitle="Rejoignez la plateforme en 30 secondes">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className={alertError}>{error}</p>}

        {/* role: two big buttons instead of a select */}
        <div className="grid grid-cols-2 gap-2">
          {roles.map((r) => (
            <button key={r.value} type="button" onClick={() => setForm({ ...form, role: r.value })}
              className={
                "flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-sm font-medium transition-colors " +
                (form.role === r.value
                  ? "border-midnight bg-midnight text-white"
                  : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50")
              }>
              <Icon name={r.icon} className={form.role === r.value ? "size-5 text-lime-400" : "size-5"} />
              {r.text}
            </button>
          ))}
        </div>

        <label className="block">
          <span className={label}>Nom complet</span>
          <input name="nom" placeholder="Ex. Lina Haddad" value={form.nom} onChange={handleChange} className={input} required />
        </label>
        <label className="block">
          <span className={label}>E-mail</span>
          <input name="email" type="email" placeholder="vous@exemple.com" value={form.email} onChange={handleChange} className={input} required />
        </label>
        <label className="block">
          <span className={label}>Mot de passe</span>
          <input name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} className={input} required />
        </label>
        <button disabled={loading} className={`${btn} w-full py-2.5`}>
          {loading ? "Création..." : "Créer mon compte"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-neutral-500">
        Déjà un compte ? <Link to="/login" className="font-medium text-midnight underline decoration-lime-400 decoration-2 underline-offset-4">Se connecter</Link>
      </p>
    </AuthCard>
  );
}
