import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useFeedback } from "../context/FeedbackContext";
import Layout from "../components/Layout";
import Hero from "../components/Hero";
import CourseCover from "../components/CourseCover";
import EmptyState from "../components/EmptyState";
import LevelBadge from "../components/LevelBadge";
import { SkeletonCards } from "../components/Skeleton";
import Icon from "../components/Icon";
import { btn, btnGhost, card, input, alertError, categoryIcon } from "../ui";

const NIVEAUX = ["", "Débutant", "Intermédiaire", "Avancé"];
const CATEGORIES = ["", "Web", "Design", "Base de données", "Data", "Mobile", "IA", "DevOps", "Général"];

// The catalog: every course, with a search, a category filter and a level filter
// (sent to the backend as ?q=...&categorie=...&niveau=...)
export default function CatalogPage() {
  const { toast } = useFeedback();
  const [catalog, setCatalog] = useState(null); // null = still loading
  const [myCourseIds, setMyCourseIds] = useState([]); // courses I'm already enrolled in
  const [search, setSearch] = useState("");
  const [categorie, setCategorie] = useState("");
  const [niveau, setNiveau] = useState("");
  const [error, setError] = useState("");

  const loadMine = async () => {
    const res = await api.get("/enrollments/me");
    setMyCourseIds(res.data.enrollments.map((e) => e.cours?._id));
  };

  const loadCatalog = async () => {
    const params = {};
    if (search) params.q = search;
    if (categorie) params.categorie = categorie;
    if (niveau) params.niveau = niveau;
    try {
      const res = await api.get("/courses", { params });
      setCatalog(res.data.courses);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger le catalogue.");
    }
  };

  useEffect(() => {
    loadMine();
  }, []);

  // reload the catalog every time a filter changes
  useEffect(() => {
    loadCatalog();
  }, [search, categorie, niveau]);

  const enroll = async (course) => {
    try {
      await api.post("/enrollments", { coursId: course._id });
      toast(`Inscrit à « ${course.titre} »`);
      loadMine();
    } catch (err) {
      toast(err.response?.data?.message || "Inscription impossible.", "error");
    }
  };

  const chip = (active) =>
    "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors " +
    (active ? "bg-lime-400 text-midnight" : "bg-white/5 text-white/60 ring-1 ring-white/10 hover:text-white");

  return (
    <Layout>
      <Hero eyebrow="Catalogue" title="Trouvez votre prochain cours"
        subtitle={catalog ? `${catalog.length} cours disponibles` : "Chargement…"} />

      {error && <p className={alertError}>{error}</p>}

      {/* categories: one row of chips, scrolls sideways on phones */}
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {CATEGORIES.map((c) => (
          <button key={c || "toutes"} onClick={() => setCategorie(c)} className={chip(categorie === c)}>
            {c && <Icon name={categoryIcon(c)} className="size-3.5" />}
            {c || "Toutes les catégories"}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* level filter as a segmented control */}
        <div className="inline-flex flex-wrap gap-1 rounded-lg bg-white/5 p-1 ring-1 ring-white/10">
          {NIVEAUX.map((n) => (
            <button key={n || "tous"} onClick={() => setNiveau(n)}
              className={
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors " +
                (niveau === n ? "bg-white text-midnight" : "text-white/60 hover:text-white")
              }>
              {n || "Tous niveaux"}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <input placeholder="Rechercher un cours" value={search}
            onChange={(e) => setSearch(e.target.value)} className={`${input} pl-9`} />
        </div>
      </div>

      {catalog === null ? (
        <SkeletonCards count={6} />
      ) : catalog.length === 0 ? (
        <EmptyState icon="search" text="Aucun cours ne correspond à votre recherche.">
          <button onClick={() => { setSearch(""); setCategorie(""); setNiveau(""); }} className={btn}>
            Effacer les filtres
          </button>
        </EmptyState>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {catalog.map((c) => {
            const inscrit = myCourseIds.includes(c._id);
            return (
              <article key={c._id} className={`${card} flex flex-col gap-4 p-4`}>
                <CourseCover categorie={c.categorie} />
                <div className="flex-1 space-y-2">
                  <LevelBadge niveau={c.niveau} />
                  <h3 className="font-semibold leading-snug">{c.titre}</h3>
                  {c.description && <p className="line-clamp-2 text-sm text-neutral-500">{c.description}</p>}
                  <p className="text-xs text-neutral-400">par {c.enseignant?.nom}</p>
                </div>
                {inscrit ? (
                  <Link to={`/etudiant/cours/${c._id}`} className={btnGhost}>
                    <Icon name="check" className="size-4 text-lime-600" /> Inscrit, ouvrir
                  </Link>
                ) : (
                  <button onClick={() => enroll(c)} className={btn}>S'inscrire</button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
