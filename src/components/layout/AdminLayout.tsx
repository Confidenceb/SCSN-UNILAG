import { useEffect, useState } from "react";
import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { Link, Navigate, Outlet, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import Loading from "../Loading";
import scsnLogo from "../../imgs/scsn-logo.png";

export default function AdminLayout() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    let active = true;
    async function verify() {
      if (!supabase) {
        if (active) setChecking(false);
        return;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        if (active) setChecking(false);
        return;
      }
      const { data, error } = await supabase.rpc("has_permission", {
        permission_key: "admin.access",
      });
      if (active) {
        setAllowed(!error && data === true);
        setChecking(false);
      }
    }
    void verify();
    const { data: listener } = supabase?.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          setAllowed(false);
          setChecking(false);
          return;
        }
        setChecking(true);
        window.setTimeout(() => {
          if (active && supabase) {
            void supabase
              .rpc("has_permission", { permission_key: "admin.access" })
              .then(({ data, error }) => {
                if (active) {
                  setAllowed(!error && data === true);
                  setChecking(false);
                }
              });
          }
        }, 0);
      },
    ) ?? { data: { subscription: { unsubscribe: () => undefined } } };
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);
  async function signOut() {
    await supabase?.auth.signOut();
    navigate("/admin/login", { replace: true });
  }
  if (checking) return <Loading label="Verifying administrator access" />;
  if (!allowed) return <Navigate to="/admin/login" replace />;
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/">
          <span className="logo-frame admin-brand-logo">
            <img src={scsnLogo} alt="" />
          </span>
          <span>
            <strong>SCSN ADMIN</strong>
            <small>CHEMISTRY · UNILAG</small>
          </span>
        </Link>
        <div className="admin-nav-label">WORKSPACE</div>
        <Link className="admin-nav-active" to="/admin">
          <ShieldCheck size={17} /> Overview
        </Link>
        <Link className="admin-nav-link" to="/admin/content/lecturers">
          Lecturers
        </Link>
        <Link className="admin-nav-link" to="/admin/content/staff">
          Non-teaching staff
        </Link>
        <Link className="admin-nav-link" to="/admin/content/courses">
          Courses
        </Link>
        <Link className="admin-nav-link" to="/admin/content/executives">
          Executives
        </Link>
        <Link className="admin-nav-link" to="/admin/content/announcements">
          Announcements
        </Link>
        <Link className="admin-nav-link" to="/admin/content/events">
          Events
        </Link>
        <Link className="admin-nav-link" to="/admin/content/gallery">
          Gallery
        </Link>
        <p className="admin-sidebar-note">
          Content management modules are being added in phases. Database
          permissions are active.
        </p>
        <div className="admin-sidebar-bottom">
          <button onClick={signOut}>
            <LogOut size={16} /> Sign out
          </button>
          <Link to="/">
            <ArrowLeft size={15} /> Public website
          </Link>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
