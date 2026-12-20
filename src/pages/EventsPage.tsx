import { useEffect, useState } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import Loading from "../components/Loading";
import DataPlaceholder from "../components/DataPlaceholder";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

type EventRow = {
  id: string;
  title: string;
  description?: string;
  starts_at?: string;
  venue?: string;
  category?: string;
  cover_image_path?: string;
  cover_image_url?: string;
};
export default function EventsPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    if (!supabase) return;
    void Promise.resolve(
      supabase
        .from("events")
        .select("id,title,description,starts_at,venue,category,cover_image_path")
        .eq("status", "published")
        .order("starts_at", { ascending: true })
        .limit(24),
    )
      .then(async ({ data, error: queryError }) => {
        if (!active) return;
        const eventsWithImages = await Promise.all(
          ((data ?? []) as EventRow[]).map(async (event) => {
            if (!event.cover_image_path || !supabase) return event;
            const { data: signed } = await supabase.storage
              .from("public-media")
              .createSignedUrl(event.cover_image_path, 60 * 15);
            return signed
              ? { ...event, cover_image_url: signed.signedUrl }
              : event;
          }),
        );
        if (!active) return;
        setEvents(eventsWithImages);
        setError(Boolean(queryError));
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
  }, []);
  return (
    <section className="page-shell">
      <div className="page-intro">
        <span className="eyebrow">DEPARTMENT & SCSN</span>
        <h1>
          Events & activities<span>.</span>
        </h1>
        <p>
          Gatherings, ideas and moments from across the Chemistry community.
        </p>
      </div>
      {loading ? (
        <Loading label="Loading events" />
      ) : error ? (
        <div className="state-note">
          Events are temporarily unavailable. Please try again later.
        </div>
      ) : events.length ? (
        <div className="event-grid">
          {events.map((event) => (
            <article className="event-card" key={event.id}>
              {event.cover_image_url && (
                <img src={event.cover_image_url} alt="" loading="lazy" />
              )}
              <div className="event-card-content">
                <span className="eyebrow">
                  {event.category ?? "DEPARTMENT EVENT"}
                </span>
                <h2>{event.title}</h2>
                {event.description && <p>{event.description}</p>}
                <div className="event-details">
                  {event.starts_at && (
                    <span>
                      <CalendarDays size={15} />
                      {new Date(event.starts_at).toLocaleDateString(undefined, {
                        dateStyle: "medium",
                      })}
                    </span>
                  )}
                  {event.venue && (
                    <span>
                      <MapPin size={15} />
                      {event.venue}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <DataPlaceholder
          title="Events archive is ready"
          description="Upcoming events, current activities and past archives will appear here once approved details are entered."
          fields={[
            "Event title",
            "Description",
            "Date & venue",
            "Category",
            "Cover image",
            "Photos / media",
            "Highlights & outcomes",
            "Executive session",
          ]}
        />
      )}
    </section>
  );
}
