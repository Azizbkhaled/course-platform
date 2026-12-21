import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import Hero from "../components/Hero";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import { Skeleton } from "../components/Skeleton";
import Icon from "../components/Icon";
import { btn, card, alertError, noteColor } from "../ui";

// "Tableau de bord": the numbers. Creating and editing courses is on the "Mes cours" page.
export default function TeacherDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/stats/enseignant")
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.response?.data?.message || "Impossible de charger le tableau de bord."));
  }, []);

  const maxInscrits = Math.max(1, ...(stats?.parCours.map((p) => p.inscrits) || [0]));

  return (
    <Layout>
      <Hero eyebrow="Tableau de bord" title={`Bonjour ${user.nom}`}
        subtitle="Vos chiffres en un coup d'œil : cours, étudiants et notes.">
        {/* "state" sends a small message to the next page: open the form directly */}
        <Link to="/enseignant/cours" state={{ nouveau: true }} className={btn}>
          <Icon name="plus" /> Nouveau cours
        </Link>
      </Hero>

      {error && <p className={alertError}>{error}</p>}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard loading={!stats} icon="book" label="Mes cours" value={stats?.nbCours ?? "–"} />
        <StatCard loading={!stats} icon="file" label="Leçons publiées" value={stats?.nbLecons ?? "–"} />
        <StatCard loading={!stats} icon="users" label="Étudiants" value={stats?.nbEtudiants ?? "–"}
          hint={stats ? `${stats.nbInscriptions} inscriptions au total` : ""} />
        <StatCard loading={!stats} icon="star" label="Note moyenne"
          value={stats?.moyenneGenerale != null ? `${stats.moyenneGenerale}/20` : "–"} />
      </section>

      {/* while loading: two grey blocks with the size of the chart and the table */}
      {!stats && !error && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      )}

      {stats && stats.parCours.length === 0 && (
        <EmptyState icon="book" text="Créez votre premier cours pour voir vos statistiques ici." />
      )}

      {stats?.parCours.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* enrollments per course: a horizontal bar chart made with divs, one color, value at the end */}
          <section className={`${card} p-6`}>
            <div className="mb-5 flex items-baseline justify-between">
              <h2 className="font-semibold">Inscriptions par cours</h2>
              <p className="text-xs text-neutral-500">étudiants</p>
            </div>
            <div className="space-y-3">
              {stats.parCours.map((p) => (
                <div key={p._id} className="grid grid-cols-[minmax(0,10rem)_1fr_2rem] items-center gap-4 text-sm">
                  <span className="truncate text-neutral-600">{p.titre}</span>
                  <div className="h-2.5 rounded-full bg-neutral-100">
                    <div className="h-full rounded-full bg-lime-500" style={{ width: `${(p.inscrits / maxInscrits) * 100}%` }} />
                  </div>
                  <span className="tabular text-right font-semibold">{p.inscrits}</span>
                </div>
              ))}
            </div>
          </section>

          {/* summary table */}
          <section className={`${card} overflow-hidden`}>
            <h2 className="p-6 pb-3 font-semibold">Résumé par cours</h2>
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-neutral-400">
                <tr>
                  <th className="px-6 py-2 font-medium">Cours</th>
                  <th className="px-2 py-2 text-right font-medium">Avis</th>
                  <th className="px-2 py-2 text-right font-medium">Note</th>
                  <th className="px-6 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {stats.parCours.map((p) => (
                  <tr key={p._id}>
                    <td className="max-w-0 truncate px-6 py-3 font-medium">{p.titre}</td>
                    <td className="tabular px-2 py-3 text-right text-neutral-500">{p.nbAvis}</td>
                    <td className={`tabular px-2 py-3 text-right font-semibold ${p.moyenne != null ? noteColor(p.moyenne) : "text-neutral-400"}`}>
                      {p.moyenne != null ? `${p.moyenne}/20` : "–"}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Link to={`/enseignant/cours/${p._id}`} className="inline-flex items-center gap-1 text-xs font-semibold hover:underline">
                        Gérer <Icon name="arrowRight" className="size-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}
    </Layout>
  );
}
