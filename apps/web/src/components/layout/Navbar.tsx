import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cna } from "@/lib/cna";
import { useTheme } from "@/hooks/useTheme";
import { ThemeToggle } from "./ThemeToggle";

type NavItem = { to: string; label: string };

const centerNav: ReadonlyArray<NavItem> = [
  { to: "/#home", label: "Home" },
  { to: "/#features", label: "Features" },
  { to: "/#pricing", label: "Pricing" },
  { to: "/#about", label: "About" },
  { to: "/#contact", label: "Contact" },
];

const ctaPrimary =
  "inline-flex h-9 items-center justify-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-700 hover:shadow-md focus-ring active:scale-[0.98] dark:bg-brand-500 dark:hover:bg-brand-400";
const ctaGhost =
  "inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-ring dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white";

/**
 * Navbar — sticky, scroll-aware top bar.
 *
 * Layout (≥md):  [Logo + Brand]   [Center nav]   [Login + Sign up + Theme]
 * Layout (<md):   [Logo]                       [Hamburger] — opens mobile sheet
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    if (!mobileOpen) return;
    const close = () => setMobileOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, [mobileOpen]);

  return (
    <header
      className={cna(
        "sticky top-0 z-50 w-full border-b transition-all duration-300",
        scrolled
          ? "border-border bg-white/80 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80"
          : "border-transparent bg-white/0 dark:bg-slate-950/0",
      )}
    >
      <div className="container-prose flex h-16 items-center justify-between">
        {/* Left — logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus-ring rounded-md"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 text-sm font-bold text-white shadow-glow transition-transform group-hover:scale-105">
            P
            <span className="absolute -inset-0.5 -z-10 rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 opacity-30 blur-md transition-opacity group-hover:opacity-60" />
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
            Personal OS
          </span>
        </Link>

        {/* Center — primary nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {centerNav.map((item) => (
            <a
              key={item.to}
              href={item.to}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-ring dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right — auth + theme */}
        <div className="flex items-center gap-1.5">
          <div className="hidden md:block">
            <ThemeToggle theme={theme} onToggle={toggle} />
          </div>
          <Link to="/login" className={cna(ctaGhost, "hidden sm:inline-flex")}>
            Login
          </Link>
          <Link
            to="/signup"
            className={cna(ctaPrimary, "hidden sm:inline-flex")}
          >
            Sign Up
          </Link>
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-100 focus-ring dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              {mobileOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cna(
          "md:hidden overflow-hidden border-t border-border transition-all duration-300 ease-out-expo",
          mobileOpen
            ? "max-h-96 opacity-100 dark:border-slate-800"
            : "max-h-0 opacity-0",
        )}
      >
        <nav
          aria-label="Mobile"
          className="container-prose flex flex-col gap-1 py-3"
        >
          {centerNav.map((item) => (
            <a
              key={item.to}
              href={item.to}
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {item.label}
            </a>
          ))}
          <div className="mt-2 flex items-center gap-2 border-t border-border pt-3 dark:border-slate-800">
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className={cna(ctaGhost, "flex-1")}
            >
              Login
            </Link>
            <Link
              to="/signup"
              onClick={() => setMobileOpen(false)}
              className={cna(ctaPrimary, "flex-1")}
            >
              Sign Up
            </Link>
            <ThemeToggle theme={theme} onToggle={toggle} />
          </div>
        </nav>
      </div>
    </header>
  );
}
