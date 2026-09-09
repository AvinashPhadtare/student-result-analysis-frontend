import { Routes, Route, Link, NavLink } from "react-router-dom";
import Home from "./pages/Home";
import Students from "./pages/Students";
import Subjects from "./pages/Subjects";

function SiteHeader() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `border-b-2 px-1 py-4 text-sm font-medium transition-colors ${
      isActive
        ? "border-primary text-primary"
        : "border-transparent text-muted-foreground hover:text-foreground"
    }`;

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <Link to="/" className="py-5 font-serif text-xl font-bold text-foreground">
          Student Result Analysis
        </Link>
        <nav className="flex gap-6" aria-label="Main navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/students" className={linkClass}>
            Students
          </NavLink>
          <NavLink to="/subjects" className={linkClass}>
            Subjects
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 lg:py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/students" element={<Students />} />
          <Route path="/subjects" element={<Subjects />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        Student Result Analysis &middot; class records dashboard
      </footer>
    </div>
  );
}
