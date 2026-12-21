import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../api";
import Layout from "../components/Layout";
import Hero from "../components/Hero";
import CourseForm from "../components/CourseForm";
import CourseCover from "../components/CourseCover";
import EmptyState from "../components/EmptyState";
import { SkeletonCards } from "../components/Skeleton";
import { useFeedback } from "../context/FeedbackContext";
import LevelBadge from "../components/LevelBadge";
import Icon from "../components/Icon";
import { btn, btnGhost, btnDanger, card, alertError, noteColor } from "../ui";

// "Mes cours": create, edit, delete my courses
export default function TeacherCoursesPage() {
  const location = useLocation();
  const { toast, confirm } = useFeedback();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [parCours, setParCours] = useState([]); // students + average for each course (from the stats)
  // the form is already open if we came from the "Nouveau cours" button of the dashboard
  const [editing, setEditing] = useState(location.state?.nouveau ? {} : null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [c, s] = await Promise.all([api.get("/courses/mine"), api.get("/stats/enseignant")]);
      setCourses(c.data.courses);
      setParCours(s.data.parCours);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger vos cours.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveCourse = async (data) => {
    if (editing._id) await api.put(`/courses/${editing._id}`, data); // UPDATE
    else await api.post("/courses", data); // CREATE
    toast(editing._id ? "Cours modifié" : "Cours créé");
    setEditing(null);
    load();
  };

  const deleteCourse = async (course) => {
    if (!(await confirm(`« ${course.titre} » et toutes ses leçons seront supprimés.`))) return;
    await api.delete(`/courses/${course._id}`);
    toast("Cours supprimé");
    load();
  };

  const openForm = (course) => {
    setEditing(course);
    window.scrollTo({ top: 0 });
  };

  const statFor = (id) => parCours.find((p) => p._id === id);

  return (
    <Layout>
      <Hero eyebrow="Mes cours" title="Gérer mes cours" subtitle={`${courses.length} cours publiés`}>
        {!editing && (
          <button onClick={() => openForm({})} className={btn}><Icon name="plus" /> Nouveau cours</button>
        )}
      </Hero>

      {error && <p className={alertError}>{error}</p>}

      {editing && <CourseForm initial={editing} onSave={saveCourse} onCancel={() => setEditing(null)} />}

      {loading ? (
        <SkeletonCards />
      ) : courses.length === 0 ? (
        !editing && <EmptyState icon="book" text="Vous n'avez pas encore de cours." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => {
            const s = statFor(c._id);
            return (
              <article key={c._id} className={`${card} flex flex-col gap-4 p-4`}>
                <CourseCover categorie={c.categorie} />
                <div className="flex-1 space-y-2">
                  <LevelBadge niveau={c.niveau} />
                  <h3 className="font-semibold leading-snug">{c.titre}</h3>
                  <div className="flex gap-4 text-sm text-neutral-500">
                    <span className="flex items-center gap-1.5">
                      <Icon name="users" className="size-3.5" />
                      {s?.inscrits ?? 0} inscrit{(s?.inscrits ?? 0) > 1 ? "s" : ""}
                    </span>
                    <span className={`flex items-center gap-1.5 ${s?.moyenne != null ? `font-semibold ${noteColor(s.moyenne)}` : ""}`}>
                      <Icon name="star" className="size-3.5" />
                      {s?.moyenne != null ? `${s.moyenne}/20` : "pas d'avis"}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link to={`/enseignant/cours/${c._id}`}
                    className={`${btnGhost} flex-1 border-midnight bg-midnight text-white hover:bg-midnight-light`}>
                    Gérer
                  </Link>
                  <button onClick={() => openForm(c)} className={btnGhost} title="Modifier" aria-label="Modifier">
                    <Icon name="pencil" />
                  </button>
                  <button onClick={() => deleteCourse(c)} className={btnDanger} title="Supprimer" aria-label="Supprimer">
                    <Icon name="trash" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
