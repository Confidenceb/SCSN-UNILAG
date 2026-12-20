import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Loading from "../components/Loading";
import { supabase } from "../lib/supabase";

type Lecturer = {
  id: string;
  full_name: string;
  qualification?: string;
  designation?: string;
  specialization?: string;
  biography?: string;
  research_details?: string;
  research_interests?: string[];
  publications?: Array<string | Record<string, string>>;
  official_email?: string;
  profile_url?: string;
  photo_path?: string;
};

export default function LecturerDetailPage() {
  const { id } = useParams();
  const [lecturer, setLecturer] = useState<Lecturer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase || !id) {
        setError("This lecturer profile could not be loaded.");
        setLoading(false);
        return;
      }
      try {
        const { data, error: queryError } = await supabase
          .from("lecturers")
          .select("*")
          .eq("id", id)
          .eq("status", "published")
          .maybeSingle();
        if (!active) return;
        if (queryError) setError("This lecturer profile could not be loaded.");
        setLecturer((data as Lecturer | null) ?? null);
      } catch {
        if (active) setError("This lecturer profile could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading)
    return (
      <section className="page-shell">
        <Loading label="Loading lecturer profile" />
      </section>
    );
  if (error || !lecturer)
    return (
      <section className="page-shell">
        <Link className="text-link" to="/lecturers">
          <ArrowLeft size={15} /> Back to lecturers
        </Link>
        <div className="state-note">
          {error || "This lecturer profile is not available."}
        </div>
      </section>
    );

  const publications = Array.isArray(lecturer.publications)
    ? lecturer.publications
    : [];

  return (
    <section className="page-shell lecturer-detail">
      <Link className="text-link" to="/lecturers">
        <ArrowLeft size={15} /> Back to lecturers
      </Link>
      <div className="lecturer-detail-header">
        <div className="lecturer-detail-avatar" aria-hidden="true">
          <span>
            {lecturer.full_name
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")}
          </span>
        </div>
        <div>
          <span className="eyebrow">CHEMISTRY DEPARTMENT · UNILAG</span>
          <h1>{lecturer.full_name}</h1>
          {lecturer.designation && (
            <p className="lecturer-designation">{lecturer.designation}</p>
          )}
        </div>
      </div>

      <div className="lecturer-detail-grid">
        <article>
          <span className="eyebrow">ACADEMIC PROFILE</span>
          {lecturer.qualification && (
            <p>
              <strong>Qualification:</strong> {lecturer.qualification}
            </p>
          )}
          {lecturer.specialization && (
            <p>
              <strong>Area of specialisation:</strong> {lecturer.specialization}
            </p>
          )}
          {!lecturer.qualification && !lecturer.specialization && (
            <p>
              Qualification and specialisation details will appear here from
              approved handbook information.
            </p>
          )}
          {lecturer.official_email && (
            <p>
              <strong>Email:</strong> {lecturer.official_email}
            </p>
          )}
          {lecturer.profile_url && (
            <a
              className="text-link"
              href={lecturer.profile_url}
              target="_blank"
              rel="noreferrer"
            >
              Official profile
            </a>
          )}
        </article>
        <article>
          <span className="eyebrow">RESEARCH & BIOGRAPHY</span>
          {lecturer.research_details && <p>{lecturer.research_details}</p>}
          {lecturer.biography && <p>{lecturer.biography}</p>}
          {!lecturer.research_details && !lecturer.biography && (
            <p>
              Research biography and selected publications can be added from
              approved departmental records.
            </p>
          )}
          {(lecturer.research_interests?.length ?? 0) > 0 && (
            <div className="detail-tags">
              {(lecturer.research_interests ?? []).map((interest) => (
                <span key={interest}>{interest}</span>
              ))}
            </div>
          )}
        </article>
      </div>

      {publications.length > 0 && (
        <article className="lecturer-publications">
          <span className="eyebrow">PUBLICATIONS</span>
          <ol>
            {publications.map((publication, index) => (
              <li key={index}>
                {typeof publication === "string"
                  ? publication
                  : JSON.stringify(publication)}
              </li>
            ))}
          </ol>
        </article>
      )}
    </section>
  );
}
