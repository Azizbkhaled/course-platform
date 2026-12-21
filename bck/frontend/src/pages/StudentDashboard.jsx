import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useFeedback } from "../context/FeedbackContext";
import { SkeletonCards } from "../components/Skeleton";
import Layout from "../components/Layout";
import Hero from "../components/Hero";
import StatCard from "../components/StatCard";
import ProgressBar from "../components/ProgressBar";
import CourseCover from "../components/CourseCover";
import EmptyState from "../components/EmptyState";
import LevelBadge from "../components/LevelBadge";
import Icon from "../components/Icon";
import { btn, btnGhost, card, alertError } from "../ui";

// "Mon espace": my stats and the courses I follow. The catalog is on its own page (/catalogue).
export default function StudentDashboard() {
  const { user } = useAuth();
  const { toast, confirm } = useFeedback();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [s, e] = await Promise.all([api.get("/stats/etudiant"), api.get("/enrollments/me")]);
      setStats(s.data);
      setEnrollments(e.data.enrollments);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger le tableau de bord.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const unenroll = async (enrollment) => {
    const ok = await confirm(`Se désinscrire de « ${enrollment.cours.titre} » ? Votre progression sera perdue.`, "Se désinscrire");
    if (!ok) return;
    await api.delete(`/enrollments/${enrollment._id}`);
    toast("Désinscription effectuée");
    load();
  };

  // the course to continue = the unfinished one with the most progress
  const aReprendre = enrollments
    .filter((e) => e.progression < 100)
    .sort((a, b) => b.progression - a.progression)[0];

  return (
    <Layout>
      <Hero
        eyebrow="Mon espace"
        title={`Bonjour ${user.nom}`}
        subtitle={
          aReprendre
            ? `Vous en êtes à ${aReprendre.progression}% de « ${aReprendre.cours?.titre} ».`
            : "Voici vos cours et votre progression."
        }
      >
        {/* only one button here: continue where I stopped (the catalog is in the nav bar) */}
        {aReprendre && (
          <Link to={`/etudiant/cours/${aReprendre.cours?._id}`} className={btn}>
            <Icon name="play" className="size-3.5" filled /> Reprendre le cours
          </Link>
        )}
      </Hero>

      {error && <p className={alertError}>{error}</p>}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard loading={!stats} icon="book" label="Cours suivis" value={stats?.nbCours ?? "–"} />
        <StatCard loading={!stats} icon="award" label="Cours terminés" value={stats?.coursTermines ?? "–"} />
        <StatCard loading={!stats} icon="check" label="Leçons terminées" value={stats?.leconsFaites ?? "–"} />
        <StatCard loading={!stats} icon="trending" label="Progression moyenne" value={stats ? `${stats.progressionMoyenne}%` : "–"} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Mes cours</h2>
        {loading ? (
          <SkeletonCards />
        ) : enrollments.length === 0 ? (
          <EmptyState icon="cap" text="Vous n'êtes inscrit à aucun cours pour l'instant.">
            <Link to="/catalogue" className={btn}>
              Trouver un cours <Icon name="arrowRight" />
            </Link>
          </EmptyState>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {enrollments.map((e) => (
              <article key={e._id} className={`${card} flex flex-col gap-4 p-4`}>
                <CourseCover categorie={e.cours?.categorie} />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <LevelBadge niveau={e.cours?.niveau} />
                    {e.progression === 100 && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-lime-700">
                        <Icon name="award" className="size-3.5" /> Terminé
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold leading-snug">{e.cours?.titre}</h3>
                  <p className="text-xs text-neutral-500">{e.leconsTerminees.length}/{e.totalLecons} leçons terminées</p>
                  <ProgressBar value={e.progression} />
                </div>
                <div className="flex gap-2">
                  <Link to={`/etudiant/cours/${e.cours?._id}`}
                    className={`${btnGhost} flex-1 border-midnight bg-midnight text-white hover:bg-midnight-light`}>
                    {e.progression === 100 ? "Revoir" : e.progression === 0 ? "Commencer" : "Continuer"}
                  </Link>
                  <button onClick={() => unenroll(e)} className={btnGhost} title="Se désinscrire" aria-label="Se désinscrire">
                    <Icon name="x" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}
