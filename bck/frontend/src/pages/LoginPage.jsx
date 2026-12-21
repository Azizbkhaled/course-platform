import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, dashboardPath } from "../context/AuthContext";
import AuthCard from "../components/AuthCard";
import { btn, btnGhost, input, label, alertError } from "../ui";

// demo accounts created by "npm run seed" (password 12345678)
const demo = [
  { text: "Enseignant", email: "sami@test.com" },
  { text: "Étudiant", email: "ali@test.com" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(dashboardPath(user)); // teacher -> /enseignant, student -> /etudiant
    } catch (err) {
      // the message comes from our backend, e.g. "E-mail ou mot de passe incorrect."
      setError(err.response?.data?.message || "Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword("12345678");
  };

  return (
    <AuthCard title="Bon retour" subtitle="Connectez-vous pour continuer">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className={alertError}>{error}</p>}
        <label className="block">
          <span className={label}>E-mail</span>
          <input type="email" placeholder="vous@exemple.com" value={email}
            onChange={(e) => setEmail(e.target.value)} className={input} required />
        </label>
        <label className="block">
          <span className={label}>Mot de passe</span>
          <input type="password" placeholder="••••••••" value={password}
            onChange={(e) => setPassword(e.target.value)} className={input} required />
        </label>
        <button disabled={loading} className={`${btn} w-full py-2.5`}>
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>

      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
        <p className="mb-2 text-xs font-medium text-neutral-500">Comptes de démonstration</p>
        <div className="flex gap-2">
          {demo.map((d) => (
            <button key={d.email} type="button" onClick={() => fillDemo(d.email)} className={`${btnGhost} flex-1 py-1.5 text-xs`}>
              {d.text}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-neutral-500">
        Pas de compte ? <Link to="/signup" className="font-medium text-midnight underline decoration-lime-400 decoration-2 underline-offset-4">S'inscrire</Link>
      </p>
    </AuthCard>
  );
}
