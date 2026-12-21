import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { initials } from "../ui";
import Icon from "./Icon";
import Logo from "./Logo";

// Nav bar at the top of every logged-in page
export default function Navbar() {
  const { user, logout } = useAuth();
  const teacher = user.role === "enseignant";

  // "end" = only active on exactly this address
  const links = teacher
    ? [
        { to: "/enseignant", end: true, icon: "dashboard", text: "Tableau de bord" },
        { to: "/enseignant/cours", end: false, icon: "book", text: "Mes cours" },
      ]
    : [
        { to: "/etudiant", end: false, icon: "cap", text: "Mon espace" },
        { to: "/catalogue", end: true, icon: "search", text: "Catalogue" },
      ];

  const linkClass = ({ isActive }) =>
    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors " +
    (isActive ? "bg-white/10 text-white" : "text-white/55 hover:text-white");

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-midnight/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
        <Logo />

        {/* links: second row on phones, next to the logo on bigger screens */}
        <nav className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {({ isActive }) => (
                <>
                  <Icon name={l.icon} className={isActive ? "size-4 text-lime-400" : "size-4"} />
                  {l.text}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* user + logout, pushed to the right */}
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight">{user.nom}</p>
            <p className="text-xs text-white/50">{teacher ? "Enseignant" : "Étudiant"}</p>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-lime-400 text-sm font-semibold text-midnight">
            {initials(user.nom)}
          </span>
          <button onClick={logout} title="Déconnexion" aria-label="Déconnexion"
            className="grid size-9 place-items-center rounded-lg text-white/55 transition-colors hover:bg-white/10 hover:text-white">
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </header>
  );
}
