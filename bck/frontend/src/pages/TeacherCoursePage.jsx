import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import Layout from "../components/Layout";
import ProgressBar from "../components/ProgressBar";
import CourseCover from "../components/CourseCover";
import EmptyState from "../components/EmptyState";
import { SkeletonCourseHeader, SkeletonRows } from "../components/Skeleton";
import { useFeedback } from "../context/FeedbackContext";
import LevelBadge from "../components/LevelBadge";
import Icon from "../components/Icon";
import { btn, btnGhost, btnDanger, card, input, label, alertError, noteColor, initials } from "../ui";

const emptyLesson = { titre: "", contenu: "", ordre: 1, duree: 10 };

// one course, seen by its teacher: lessons (CRUD), enrolled students, reviews
export default function TeacherCoursePage() {
  const { id } = useParams(); // the :id in /enseignant/cours/:id
  const { toast, confirm } = useFeedback();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [students, setStudents] = useState([]);
  const [reviews, setReviews] = useState({ reviews: [], moyenne: null });
  const [lessonForm, setLessonForm] = useState(emptyLesson);
  const [editingId, setEditingId] = useState(null); // id of the lesson being edited, or null
  const [tab, setTab] = useState("lecons"); // which tab is open: lecons, etudiants or avis
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [c, l, s, r] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get(`/courses/${id}/lessons`),
        api.get(`/enrollments/course/${id}`),
        api.get(`/courses/${id}/reviews`),
      ]);
      setCourse(c.data.course);
      setLessons(l.data.lessons);
      setStudents(s.data.students);
      setReviews(r.data);
      if (!editingId) setLessonForm((f) => ({ ...f, ordre: l.data.lessons.length + 1 }));
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger le cours.");
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleChange = (e) => setLessonForm({ ...lessonForm, [e.target.name]: e.target.value });

  const saveLesson = async (e) => {
    e.preventDefault();
    setError("");
    // inputs give text: turn ordre and duree into numbers
    const data = { ...lessonForm, ordre: Number(lessonForm.ordre), duree: Number(lessonForm.duree) };
    try {
      if (editingId) await api.put(`/courses/${id}/lessons/${editingId}`, data);
      else await api.post(`/courses/${id}/lessons`, data);
      toast(editingId ? "Leçon modifiée" : "Leçon ajoutée");
      setEditingId(null);
      setLessonForm(emptyLesson);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
    }
  };

  const startEdit = (lesson) => {
    setEditingId(lesson._id);
    setLessonForm({ titre: lesson.titre, contenu: lesson.contenu, ordre: lesson.ordre, duree: lesson.duree });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setLessonForm({ ...emptyLesson, ordre: lessons.length + 1 });
  };

  const deleteLesson = async (lesson) => {
    if (!(await confirm(`La leçon « ${lesson.titre} » sera supprimée.`))) return;
    await api.delete(`/courses/${id}/lessons/${lesson._id}`);
    toast("Leçon supprimée");
    load();
  };

  const dureeTotale = lessons.reduce((sum, l) => sum + l.duree, 0);
  const tabs = [
    { key: "lecons", text: "Leçons", count: lessons.length },
    { key: "etudiants", text: "Étudiants", count: students.length },
    { key: "avis", text: "Avis", count: reviews.reviews.length },
  ];

  return (
    <Layout>
      <Link to="/enseignant" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white">
        <Icon name="arrowLeft" /> Tableau de bord
      </Link>
      {error && <p className={alertError}>{error}</p>}

      {/* still loading: grey header + rows */}
      {!course && !error && (
        <>
          <SkeletonCourseHeader />
          <SkeletonRows />
        </>
      )}

      {course && (
        <section className={`${card} grid gap-6 p-6 md:grid-cols-[16rem_1fr]`}>
          <CourseCover categorie={course.categorie} size="lg" />
          <div className="space-y-3">
            <LevelBadge niveau={course.niveau} />
            <h1 className="text-2xl font-semibold tracking-tight">{course.titre}</h1>
            {course.description && <p className="text-neutral-600">{course.description}</p>}
            <div className="flex flex-wrap gap-5 pt-1 text-sm text-neutral-500">
              <span className="flex items-center gap-1.5"><Icon name="file" /> {lessons.length} leçons</span>
              <span className="flex items-center gap-1.5"><Icon name="clock" /> {dureeTotale} min</span>
              <span className="flex items-center gap-1.5"><Icon name="users" /> {students.length} inscrits</span>
              <span className={`flex items-center gap-1.5 ${reviews.moyenne != null ? noteColor(reviews.moyenne) : ""}`}>
                <Icon name="star" /> {reviews.moyenne != null ? `${reviews.moyenne}/20` : "pas d'avis"}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* tabs: an underline under the open tab */}
      {course && <>
      <div className="flex gap-6 border-b border-white/10">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={
              "-mb-px flex items-center gap-2 border-b-2 pb-3 text-sm font-medium transition-colors " +
              (tab === t.key ? "border-lime-400 text-white" : "border-transparent text-white/50 hover:text-white")
            }>
            {t.text}
            <span className={`tabular rounded-full px-2 py-0.5 text-xs ${tab === t.key ? "bg-lime-400 text-midnight" : "bg-white/10"}`}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* LESSONS */}
      {tab === "lecons" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <section className="space-y-3">
            {lessons.length === 0 && <EmptyState icon="file" text="Ajoutez la première leçon de ce cours." />}
            {lessons.map((l) => (
              <div key={l._id}
                className={`${card} flex items-center gap-4 p-4 ${editingId === l._id ? "ring-2 ring-lime-400" : ""}`}>
                <span className="tabular grid size-9 shrink-0 place-items-center rounded-lg bg-midnight text-sm font-semibold text-lime-400">{l.ordre}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{l.titre}</p>
                  <p className="flex items-center gap-1 text-xs text-neutral-500"><Icon name="clock" className="size-3" /> {l.duree} min</p>
                </div>
                <button onClick={() => startEdit(l)} className={btnGhost} title="Modifier" aria-label="Modifier"><Icon name="pencil" /></button>
                <button onClick={() => deleteLesson(l)} className={btnDanger} title="Supprimer" aria-label="Supprimer"><Icon name="trash" /></button>
              </div>
            ))}
          </section>

          <form onSubmit={saveLesson} className={`${card} h-fit space-y-4 p-5 lg:sticky lg:top-6`}>
            <h3 className="font-semibold">{editingId ? "Modifier la leçon" : "Ajouter une leçon"}</h3>
            <label className="block">
              <span className={label}>Titre</span>
              <input name="titre" placeholder="Ex. Introduction" value={lessonForm.titre} onChange={handleChange} className={input} required />
            </label>
            <label className="block">
              <span className={label}>Contenu</span>
              <textarea name="contenu" placeholder="Texte de la leçon ou lien vidéo" value={lessonForm.contenu}
                onChange={handleChange} className={input} rows={4} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={label}>Ordre</span>
                <input name="ordre" type="number" inputMode="numeric" min="1" value={lessonForm.ordre} onChange={handleChange} className={input} />
              </label>
              <label className="block">
                <span className={label}>Durée (min)</span>
                <input name="duree" type="number" inputMode="numeric" min="0" value={lessonForm.duree} onChange={handleChange} className={input} />
              </label>
            </div>
            <div className="flex gap-2">
              {editingId && <button type="button" onClick={cancelEdit} className={btnGhost}>Annuler</button>}
              <button className={`${btn} flex-1`}>{editingId ? "Enregistrer" : "Ajouter"}</button>
            </div>
          </form>
        </div>
      )}

      {/* STUDENTS */}
      {tab === "etudiants" && (
        <section>
          {students.length === 0 ? (
            <EmptyState icon="users" text="Aucun étudiant inscrit pour l'instant." />
          ) : (
            <div className={`${card} divide-y divide-neutral-100`}>
              {students.map((s) => (
                <div key={s.etudiant._id} className="grid items-center gap-4 p-4 sm:grid-cols-[1fr_14rem]">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-midnight text-xs font-semibold text-lime-400">{initials(s.etudiant.nom)}</span>
                    <div>
                      <p className="font-medium">{s.etudiant.nom}</p>
                      <p className="text-xs text-neutral-500">{s.etudiant.email}</p>
                    </div>
                  </div>
                  <ProgressBar value={s.progression} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* REVIEWS */}
      {tab === "avis" && (
        <section className="grid gap-4 md:grid-cols-2">
          {reviews.reviews.length === 0 && <EmptyState icon="star" text="Pas encore d'avis sur ce cours." />}
          {reviews.reviews.map((r) => (
            <div key={r._id} className={`${card} p-5`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-midnight text-xs font-semibold text-lime-400">{initials(r.etudiant?.nom)}</span>
                  <p className="font-medium">{r.etudiant?.nom}</p>
                </div>
                <span className={`tabular text-lg font-semibold ${noteColor(r.note)}`}>{r.note}/20</span>
              </div>
              {r.commentaire && <p className="mt-3 text-sm text-neutral-600">« {r.commentaire} »</p>}
            </div>
          ))}
        </section>
      )}
      </>}
    </Layout>
  );
}
