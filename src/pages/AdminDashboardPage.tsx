import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  FlaskConical,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

const metrics = [
  { table: "lecturers", label: "Lecturers", icon: UsersRound },
  {
    table: "non_teaching_staff",
    label: "Non-teaching staff",
    icon: UsersRound,
  },
  { table: "executives", label: "Executives", icon: UsersRound },
  { table: "courses", label: "Courses", icon: FlaskConical },
  { table: "materials", label: "Materials", icon: BookOpen },
  { table: "events", label: "Events", icon: CalendarDays },
  { table: "announcements", label: "Announcements", icon: Bell },
];
export default function AdminDashboardPage() {
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) return;
      const results = await Promise.all(
        metrics.map(async ({ table }) => {
          const { count, error } = await supabase!
            .from(table)
            .select("id", { count: "exact", head: true });
          return [table, error ? null : (count ?? 0)] as const;
        }),
      );
      if (active) setCounts(Object.fromEntries(results));
    }
    void load();
    return () => {
      active = false;
    };
  }, []);
  return (
    <>
      <header className="admin-topbar">
        <div>
          <span className="eyebrow">ADMINISTRATION · SCSN UNILAG</span>
          <h1>Overview</h1>
        </div>
        <Link to="/" className="text-link">
          View website <ArrowUpRight size={16} />
        </Link>
      </header>
      <section className="admin-welcome">
        <span className="eyebrow">YOUR WORKSPACE</span>
        <h2>Good to have you here.</h2>
        <p>
          Review the content overview. The official handbook will guide verified
          department information when available.
        </p>
      </section>
      <section className="admin-metrics">
        {metrics.map(({ table, label, icon: Icon }) => (
          <article className="metric-card" key={table}>
            <div>
              <span>{label}</span>
              <Icon size={18} />
            </div>
            <strong>
              {counts[table] === undefined
                ? "—"
                : counts[table] === null
                  ? "—"
                  : counts[table]}
            </strong>
            <small>records in workspace</small>
          </article>
        ))}
      </section>
      <section className="admin-next">
        <span className="eyebrow">CONTENT WORKFLOWS</span>
        <h2>Manage the department’s knowledge.</h2>
        <p>
          Content editing screens will be delivered in the next implementation
          phase. Role-based database access and the non-teaching staff directory
          are included in this foundation.
        </p>
        <Link className="text-link" to="/staff">
          View public staff directory <ArrowUpRight size={16} />
        </Link>
      </section>
      <p className="admin-credit">
        BUILT AND POWERED BY THE SYNERGISTS... 26/27 EXECUTIVE SESSION.
      </p>
    </>
  );
}
