import Icon from "./Icon";
import Logo from "./Logo";

const features = [
  { icon: "book", text: "Des cours créés par vos enseignants" },
  { icon: "trending", text: "Suivez votre progression leçon par leçon" },
  { icon: "star", text: "Notez chaque cours sur 20" },
];

// Shared frame for the Login and Signup pages: black panel on the left, white form on the right
export default function AuthCard({ title, subtitle, children }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="hidden flex-col justify-between p-12 lg:flex">
        <Logo />
        <div>
          <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-tight">
            Apprendre et enseigner, <span className="text-lime-400">au même endroit.</span>
          </h2>
          <ul className="mt-10 space-y-4">
            {features.map((f) => (
              <li key={f.text} className="flex items-center gap-3 text-white/70">
                <span className="grid size-9 place-items-center rounded-lg bg-white/5 text-lime-400 ring-1 ring-white/10">
                  <Icon name={f.icon} />
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/40">Projet full stack MERN</p>
      </section>

      <section className="flex items-center justify-center bg-white px-5 py-12 text-midnight">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo dark /></div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mb-8 mt-1 text-sm text-neutral-500">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
