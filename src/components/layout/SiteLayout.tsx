import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import scsnLogo from "../../imgs/scsn-logo.png";

const links = [
  ["About", "/about"],
  ["Lecturers", "/lecturers"],
  ["Staff", "/staff"],
  ["Executives", "/executives"],
  ["Academics", "/courses"],
  ["Resources", "/materials"],
  ["Events", "/events"],
] as const;

export default function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <>
      <div className="topline">
        <span>UNIVERSITY OF LAGOS</span>
        <span>CHEMISTRY DEPARTMENT · SCSN UNILAG</span>
      </div>
      <header className="site-header" ref={headerRef}>
        <Link
          className="brand"
          to="/"
          aria-label="Chemistry UNILAG home"
          onClick={() => setMenuOpen(false)}
        >
          <span className="logo-frame brand-logo-frame">
            <img src={scsnLogo} alt="" />
          </span>
          <span className="brand-copy">
            <strong>CHEMISTRY</strong>
            <small>UNIVERSITY OF LAGOS</small>
          </span>
        </Link>
        <button
          ref={menuToggleRef}
          className="menu-toggle"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav
          className={menuOpen ? "main-nav is-open" : "main-nav"}
          aria-label="Main navigation"
        >
          {links.map(([label, path]) => (
            <NavLink key={path} to={path} onClick={() => setMenuOpen(false)}>
              {label}
            </NavLink>
          ))}
          <Link
            className="nav-cta"
            to="/announcements"
            onClick={() => setMenuOpen(false)}
          >
            Notices <ArrowUpRight size={15} />
          </Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <span className="logo-frame footer-logo-frame">
              <img src={scsnLogo} alt="" />
            </span>
            <div>
              <strong>Chemistry, UNILAG</strong>
              <p>A home for discovery, learning and community.</p>
            </div>
          </div>
          <div className="footer-links">
            <Link to="/about">About</Link>
            <Link to="/courses">Courses</Link>
            <Link to="/events">Events</Link>
            <Link to="/admin/login">Admin sign in</Link>
          </div>
        </div>
        <div className="footer-credit">
          BUILT AND POWERED BY THE SYNERGISTS... 26/27 EXECUTIVE SESSION.
        </div>
        <div className="footer-bottom">
          <span>University of Lagos · Akoka, Lagos</span>
          <span>
            © {new Date().getFullYear()} Chemistry Department &amp; SCSN UNILAG
          </span>
        </div>
      </footer>
    </>
  );
}
