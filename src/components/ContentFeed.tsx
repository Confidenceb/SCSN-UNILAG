import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import { listPublished, type ContentRow } from "../lib/content";
import { isSupabaseConfigured } from "../lib/supabase";
import Loading from "./Loading";
import DataPlaceholder from "./DataPlaceholder";

const placeholderFields: Record<string, string[]> = {
  announcements: ["Title", "Category", "Publication date"],
  events: ["Event title", "Date & venue", "Cover image"],
  materials: ["Title", "Course & level", "Approved file"],
};

export default function ContentFeed({
  title,
  table,
  href,
  emptyLabel,
  limit = 3,
}: {
  title: string;
  table: string;
  href: string;
  emptyLabel: string;
  limit?: number;
}) {
  const [rows, setRows] = useState<ContentRow[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured) return;
    listPublished(table, limit)
      .then((items) => {
        if (active) setRows(items);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [limit, table]);

  return (
    <section className="feed-block">
      <div className="section-heading">
        <div>
          <span className="eyebrow">FROM THE DEPARTMENT</span>
          <h2>{title}</h2>
        </div>
        <Link className="text-link" to={href}>
          Explore all <ArrowUpRight size={16} />
        </Link>
      </div>
      {loading ? (
        <Loading label={`Loading ${title.toLowerCase()}`} />
      ) : error ? (
        <p className="state-note">
          We couldn’t load this section. Please try again later.
        </p>
      ) : rows.length ? (
        <div className="feed-grid">
          {rows.map((row) => {
            const heading = String(row.title ?? row.name ?? "Untitled");
            const detail = String(
              row.summary ??
                row.description ??
                "Open this entry for the full details.",
            );
            const date = row.published_at ?? row.created_at;
            return (
              <article className="feed-card" key={row.id}>
                <div className="card-meta">
                  {row.category && (
                    <span>{String(row.category).replaceAll("_", " ")}</span>
                  )}
                  {date && (
                    <time dateTime={String(date)}>
                      <CalendarDays size={13} />
                      {new Date(String(date)).toLocaleDateString()}
                    </time>
                  )}
                </div>
                <h3>{heading}</h3>
                <p>{detail}</p>
                <Link to={href} aria-label={`View ${heading}`}>
                  Read more <ArrowUpRight size={15} />
                </Link>
              </article>
            );
          })}
        </div>
      ) : (
        <DataPlaceholder
          compact
          title="Content slot ready"
          description={
            isSupabaseConfigured
              ? emptyLabel
              : "Connect Supabase; add verified content when approved."
          }
          fields={
            placeholderFields[table] ?? [
              "Title",
              "Description",
              "Publication date",
            ]
          }
        />
      )}
    </section>
  );
}
