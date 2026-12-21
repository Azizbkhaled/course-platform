import Navbar from "./Navbar";

export default function Layout({ children }) {
  return (
    <div className="min-h-dvh">
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8 lg:py-10">{children}</main>
    </div>
  );
}
