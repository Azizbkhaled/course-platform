import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import ProgressBar from "../components/ProgressBar";
import CourseCover from "../components/CourseCover";
import EmptyState from "../components/EmptyState";
import { SkeletonCourseHeader, SkeletonRows } from "../components/Skeleton";
import { useFeedback } from "../context/FeedbackContext";
import LevelBadge from "../components/LevelBadge";
import Icon from "../components/Icon";
import { btn, btnGhost, card, input, alertError, noteColor, initials } from "../ui";

// one course, seen by a student: lessons to follow and tick, progress, reviews /20
export default function StudentCoursePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast, confirm } = useFeedback();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null); // my enrollment in this course (or null)
  const [lessons, setLessons] = useState([]);
  const [openLesson, setOpenLesson] = useState(null); // id of the lesson whose content is shown
  const [reviews, setReviews] = useState({ reviews: [], moyenne: null });
  const [reviewForm, setReviewForm] = useState({ note: 15, commentaire: "" });
  const [editingReview, setEditingReview] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [c, e, r] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get("/enrollments/me"),
        api.get(`/courses/${id}/reviews`),
      ]);
      setCourse(c.data.course);
      setReviews(r.data);
      const mine = e.data.enrollments.find((en) => en.cours?._id === id) || null;
      setEnrollment(mine);
      // lessons are only readable when enrolled (the backend answers 403 otherwise)
      if (mine) {
        const l = await api.get(`/courses/${id}/lessons`);
        setLessons(l.data.lessons);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger le cours.");
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const enroll = async () => {
    await api.post("/enrollments", { coursId: id });
    toast("Inscription réussie, bon cours !");
    load();
  };

  const markDone = async (lessonId) => {
    await api.put(`/enrollments/${enrollment._id}/lessons/${lessonId}`);
    // was it the last lesson? then the course is finished
    const finished = enrollment.leconsTerminees.length + 1 === enrollment.totalLecons;
    toast(finished ? "Bravo, cours terminé !" : "Leçon terminée");
    load();
  };

  // my review = the one written by the logged-in user
  const myReview = reviews.reviews.find((r) => r.etudiant?._id === user.id);

  const saveReview = async (e) => {
    e.preventDefault();
    setError("");
    const data = { note: Number(reviewForm.note), commentaire: reviewForm.commentaire };
    try {
      if (myReview) await api.put(`/courses/${id}/reviews/${myReview._id}`, data);
      else await api.post(`/courses/${id}/reviews`, data);
      toast(myReview ? "Avis modifié" : "Merci pour votre avis !");
      setEditingReview(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Impossible d'enregistrer l'avis.");
    }
  };

  const deleteReview = async () => {
    if (!(await confirm("Votre avis sur ce cours sera supprimé."))) return;
    await api.delete(`/courses/${id}/reviews/${myReview._id}`);
    toast("Avis supprimé");
    load();
  };

  const startEditReview = () => {
    setReviewForm({ note: myReview.note, commentaire: myReview.commentaire });
    setEditingReview(true);
  };

  const showForm = enrollment && (!myReview || editingReview);
  // the next lesson to do = the first one not finished yet
  const nextLesson = lessons.find((l) => !enrollment?.leconsTerminees.includes(l._id));

  return (
    <Layout>
      <Link to="/etudiant" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white">
        <Icon name="arrowLeft" /> Mon espace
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
            <p className="flex flex-wrap items-center gap-3 text-sm text-neutral-500">
              par {course.enseignant?.nom}
              {reviews.moyenne != null && (
                <span className={`flex items-center gap-1 font-medium ${noteColor(reviews.moyenne)}`}>
                  <Icon name="star" className="size-3.5" /> {reviews.moyenne}/20
                </span>
              )}
            </p>
            {course.description && <p className="text-neutral-600">{course.description}</p>}
            {enrollment ? (
              <div className="max-w-md pt-1">
                <p className="mb-1.5 text-xs text-neutral-500">
                  {enrollment.leconsTerminees.length}/{enrollment.totalLecons} leçons terminées
                </p>
                <ProgressBar value={enrollment.progression} />
                {enrollment.progression === 100 && (
                  <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-lime-700">
                    <Icon name="award" /> Bravo, vous avez terminé ce cours.
                  </p>
                )}
              </div>
            ) : (
              <button onClick={enroll} className={btn}>S'inscrire à ce cours</button>
            )}
          </div>
        </section>
      )}

      {course && (
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        {/* LESSONS */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Leçons</h2>
          {!enrollment && course && (
            <EmptyState icon="lock" text="Inscrivez-vous pour accéder aux leçons de ce cours." />
          )}
          {enrollment && lessons.length === 0 && <EmptyState icon="file" text="Ce cours n'a pas encore de leçons." />}
          {enrollment && lessons.map((l) => {
            const done = enrollment.leconsTerminees.includes(l._id);
            const open = openLesson === l._id;
            const isNext = nextLesson?._id === l._id;
            return (
              <div key={l._id} className={`${card} p-4 ${isNext ? "ring-2 ring-lime-400" : ""}`}>
                <div className="flex items-center gap-4">
                  <span className={
                    "tabular grid size-9 shrink-0 place-items-center rounded-lg text-sm font-semibold " +
                    (done ? "bg-lime-400 text-midnight" : "bg-midnight text-white")
                  }>
                    {done ? <Icon name="check" /> : l.ordre}
                  </span>
                  <button onClick={() => setOpenLesson(open ? null : l._id)} className="min-w-0 flex-1 text-left">
                    <p className={`truncate font-medium ${done ? "text-neutral-500" : ""}`}>{l.titre}</p>
                    <p className="flex items-center gap-1 text-xs text-neutral-500">
                      <Icon name="clock" className="size-3" /> {l.duree} min
                      {isNext && <span className="ml-2 font-semibold text-lime-700">Prochaine leçon</span>}
                    </p>
                  </button>
                  <Icon name="chevronDown" className={`size-4 text-neutral-400 transition-transform duration-200 ease-out ${open ? "rotate-180" : ""}`} />
                  {!done && (
                    <button onClick={() => markDone(l._id)} className={`${btnGhost} shrink-0 text-xs`}>
                      <Icon name="check" className="size-3.5" /> Terminée
                    </button>
                  )}
                </div>
                {open && (
                  <p className="mt-4 whitespace-pre-line border-t border-neutral-100 pt-4 text-neutral-700">
                    {l.contenu || "(pas de contenu)"}
                  </p>
                )}
              </div>
            );
          })}
        </section>

        {/* REVIEWS */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Avis <span className="tabular text-white/50">({reviews.reviews.length})</span></h2>

          {showForm && (
            <form onSubmit={saveReview} className={`${card} space-y-4 p-5`}>
              <h3 className="font-semibold">{myReview ? "Modifier mon avis" : "Noter ce cours"}</h3>
              <label className="block">
                <span className="mb-1.5 flex items-baseline justify-between text-sm font-medium text-neutral-700">
                  Note
                  <span className={`tabular text-lg font-semibold ${noteColor(reviewForm.note)}`}>{reviewForm.note}/20</span>
                </span>
                {/* a slider from 0 to 20 */}
                <input type="range" min="0" max="20" step="1" value={reviewForm.note}
                  onChange={(e) => setReviewForm({ ...reviewForm, note: Number(e.target.value) })}
                  className="w-full accent-lime-500" />
              </label>
              <textarea placeholder="Votre commentaire (facultatif)" value={reviewForm.commentaire}
                onChange={(e) => setReviewForm({ ...reviewForm, commentaire: e.target.value })} className={input} rows={3} />
              <div className="flex gap-2">
                {editingReview && (
                  <button type="button" onClick={() => setEditingReview(false)} className={btnGhost}>Annuler</button>
                )}
                <button className={`${btn} flex-1`}>Publier</button>
              </div>
            </form>
          )}

          {reviews.reviews.length === 0 && <p className="text-sm text-white/60">Pas encore d'avis.</p>}
          {reviews.reviews.map((r) => (
            <div key={r._id} className={`${card} p-4 ${r._id === myReview?._id ? "ring-2 ring-lime-400" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-full bg-midnight text-xs font-semibold text-lime-400">{initials(r.etudiant?.nom)}</span>
                  <p className="text-sm font-medium">{r._id === myReview?._id ? "Vous" : r.etudiant?.nom}</p>
                </div>
                <span className={`tabular font-semibold ${noteColor(r.note)}`}>{r.note}/20</span>
              </div>
              {r.commentaire && <p className="mt-2 text-sm text-neutral-600">« {r.commentaire} »</p>}
              {r._id === myReview?._id && !editingReview && (
                <div className="mt-3 flex gap-4 text-xs font-medium">
                  <button onClick={startEditReview} className="text-midnight underline decoration-lime-400 decoration-2 underline-offset-2">Modifier</button>
                  <button onClick={deleteReview} className="text-rose-600 hover:underline">Supprimer</button>
                </div>
              )}
            </div>
          ))}
        </section>
      </div>
      )}
    </Layout>
  );
}
