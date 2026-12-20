import { useEffect, useState } from "react";
import { ArrowDownToLine, Search } from "lucide-react";
import { Link } from "react-router-dom";
import Loading from "../components/Loading";
import DataPlaceholder from "../components/DataPlaceholder";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

type Kind =
  | "lecturers"
  | "staff"
  | "executives"
  | "course_reps"
  | "courses"
  | "materials"
  | "announcements"
  | "gallery_entries";
type Row = {
  id: string;
  full_name?: string;
  title?: string;
  course_code?: string;
  name?: string;
  position?: string;
  designation?: string;
  academic_level?: string;
  description?: string;
  specialization?: string;
  material_type?: string;
  storage_path?: string;
  photo_path?: string;
  cover_image_path?: string;
  alt_text?: string;
  image_url?: string;
  download_url?: string;
  published_at?: string;
  nickname?: string;
  level_text?: string;
  birthday?: string;
  hobbies?: string[];
  socials?: Record<string, string>;
  biography?: string;
  role_title?: string;
  unit?: string;
  qualification?: string;
  levels?: { name?: string };
  academic_programs?: { name?: string };
};
const config: Record<
  Kind,
  {
    title: string;
    intro: string;
    table: string;
    noun: string;
    search: string;
    fields: string[];
  }
> = {
  lecturers: {
    title: "Lecturers",
    intro:
      "Meet the academic staff whose teaching and research support chemistry at UNILAG.",
    table: "lecturers",
    noun: "lecturers",
    search: "full_name",
    fields: [
      "Full name",
      "Photograph",
      "Designation",
      "Specialisation",
      "Research interests",
      "Biography",
      "Official links",
    ],
  },
  staff: {
    title: "Non-teaching staff",
    intro:
      "Meet the non-teaching staff who support the work and daily life of the Chemistry Department.",
    table: "non_teaching_staff",
    noun: "staff members",
    search: "full_name",
    fields: [
      "Full name",
      "Role / unit",
      "Photograph (optional)",
      "Biography",
      "Official contact (if provided)",
    ],
  },
  executives: {
    title: "SCSN executives",
    intro:
      "Discover the people serving the SCSN UNILAG community across current and past sessions.",
    table: "executives",
    noun: "executives",
    search: "full_name",
    fields: [
      "Executive session",
      "Name",
      "Portfolio",
      "Level",
      "Biography",
      "Photograph",
    ],
  },
  course_reps: {
    title: "Course representatives",
    intro:
      "Find the representatives supporting communication across academic levels and courses.",
    table: "course_reps",
    noun: "representatives",
    search: "full_name",
    fields: [
      "Academic level",
      "Course / class",
      "Name",
      "Academic year",
      "Authorised contact",
    ],
  },
  courses: {
    title: "Courses",
    intro: "Browse courses by title, code and academic level.",
    table: "courses",
    noun: "courses",
    search: "title",
    fields: [
      "Course code",
      "Course title",
      "Level",
      "Credit units",
      "Description",
      "Relevant lecturer",
    ],
  },
  materials: {
    title: "Academic materials",
    intro:
      "Find approved notes, slides, past questions and other learning resources.",
    table: "materials",
    noun: "materials",
    search: "title",
    fields: [
      "Title",
      "Course code",
      "Level",
      "Material type",
      "Description",
      "Approved file",
    ],
  },
  announcements: {
    title: "Announcements",
    intro: "The latest published academic and community notices.",
    table: "announcements",
    noun: "announcements",
    search: "title",
    fields: ["Title", "Category", "Summary", "Publication date", "Full notice"],
  },
  gallery_entries: {
    title: "Gallery",
    intro: "A growing visual archive of departmental and SCSN moments.",
    table: "gallery_entries",
    noun: "gallery entries",
    search: "title",
    fields: [
      "Image",
      "Caption",
      "Activity / event",
      "Date",
      "Image description",
    ],
  },
};

export default function DirectoryPage({ kind }: { kind: Kind }) {
  const page = config[kind];
  const [rows, setRows] = useState<Row[]>([]);
  const [query, setQuery] = useState("");
  const [pageNumber, setPageNumber] = useState(0);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const pageSize = 12;

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    let request = supabase
      .from(page.table)
      .select(
        kind === "courses" ? "*, levels(name), academic_programs(name)" : "*",
      )
      .eq("status", "published")
      .order(kind === "courses" ? "course_code" : "created_at", {
        ascending: kind === "courses",
      })
      .range(pageNumber * pageSize, pageNumber * pageSize + pageSize);
    if (query.trim()) request = request.ilike(page.search, `%${query.trim()}%`);
    void Promise.resolve(request).then(async ({ data, error: resultError }) => {
      if (!active) return;
      if (resultError)
        setError(
          "This directory is temporarily unavailable. Please try again later.",
        );
      else {
        const result = await Promise.all(
          ((data ?? []) as unknown as Row[]).map(async (row) => {
            const path =
              row.photo_path ?? row.cover_image_path ?? row.storage_path;
            if (!path || !supabase) return row;
            const bucket =
              kind === "materials" ? "academic-materials" : "public-media";
            const { data: signed, error: signedError } = await supabase.storage
              .from(bucket)
              .createSignedUrl(path, 60 * 15);
            if (signedError) return row;
            return kind === "materials"
              ? { ...row, download_url: signed.signedUrl }
              : { ...row, image_url: signed.signedUrl };
          }),
        );
        if (!active) return;
        setHasMore(result.length > pageSize);
        setRows(result.slice(0, pageSize));
      }
    })
      .catch(() => {
        if (active)
          setError(
            "This directory is temporarily unavailable. Please try again later.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [kind, page.table, page.search, pageNumber, query]);

  const curatedDriveUrl = import.meta.env.VITE_CURATED_RESOURCE_DRIVE_URL as
    | string
    | undefined;

  return (
    <section className="page-shell">
      <div className="page-intro">
        <span className="eyebrow">EXPLORE THE DEPARTMENT</span>
        <h1>
          {page.title}
          <span>.</span>
        </h1>
        <p>{page.intro}</p>
      </div>
      <div className="directory-toolbar">
        <label className="search-box">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPageNumber(0);
            }}
            placeholder={`Search ${page.noun}`}
            aria-label={`Search ${page.noun}`}
          />
        </label>
        <span className="result-note">
          {isSupabaseConfigured
            ? "Published information"
            : "Database not connected"}
        </span>
      </div>
      {kind === "materials" && curatedDriveUrl && (
        <a
          className="drive-resource-banner"
          href={curatedDriveUrl}
          target="_blank"
          rel="noreferrer"
        >
          <span>
            <strong>Department study resources</strong>
            <small>Open the curated Google Drive library</small>
          </span>
          <span aria-hidden="true">↗</span>
        </a>
      )}
      {!isSupabaseConfigured ? (
        <DataPlaceholder
          description={`The ${page.noun} directory is ready. Connect the database and add verified records when the handbook or approved SCSN records are available.`}
          fields={page.fields}
        />
      ) : loading ? (
        <Loading label={`Loading ${page.noun}`} />
      ) : error ? (
        <div className="state-note">{error}</div>
      ) : rows.length ? (
        <>
          <div className="directory-grid">
            {[...rows]
              .sort((a, b) => {
                if (kind !== "courses") return 0;
                const levelA = Number(
                  String(a.levels?.name ?? "0").match(/\d+/)?.[0] ?? 0,
                );
                const levelB = Number(
                  String(b.levels?.name ?? "0").match(/\d+/)?.[0] ?? 0,
                );
                if (levelA !== levelB) return levelA - levelB;
                const programA = String(a.academic_programs?.name ?? "");
                const programB = String(b.academic_programs?.name ?? "");
                if (programA !== programB)
                  return programA.localeCompare(programB);
                return String(a.course_code ?? "").localeCompare(
                  String(b.course_code ?? ""),
                );
              })
              .map((row) => {
                const name =
                  row.full_name ?? row.title ?? row.name ?? "Department entry";
                const subline =
                  row.position ??
                  row.designation ??
                  (kind === "courses"
                    ? `${row.course_code ?? ""}${row.academic_programs?.name ? ` · ${row.academic_programs.name}` : ""}${row.levels?.name ? ` · ${row.levels.name}` : ""}`
                    : (row.academic_level ?? row.material_type ?? ""));
                const executiveDetails =
                  kind === "executives"
                    ? [
                        row.level_text,
                        row.birthday ? `Birthday: ${row.birthday}` : "",
                        row.nickname ? `Known as ${row.nickname}` : "",
                        row.hobbies?.length
                          ? `Hobbies: ${row.hobbies.join(", ")}`
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : "";
                const body =
                  kind === "lecturers"
                    ? [row.qualification, row.designation, row.specialization]
                        .filter(Boolean)
                        .join(" · ")
                    : kind === "staff"
                      ? [row.role_title, row.unit, row.biography]
                          .filter(Boolean)
                          .join(" · ")
                      : (row.specialization ??
                        row.description ??
                        row.biography ??
                        executiveDetails);
                const socials =
                  kind === "executives" && row.socials
                    ? Object.entries(row.socials).filter(([, value]) =>
                        Boolean(value),
                      )
                    : [];
                return (
                  <article className="directory-card" key={row.id}>
                    {row.image_url && (
                      <div className="directory-photo">
                        <img
                          src={row.image_url}
                          alt={row.alt_text ?? ""}
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className="directory-card-body">
                      {subline && <span className="eyebrow">{subline}</span>}
                      <h2>
                        {kind === "lecturers" ? (
                          <Link to={`/lecturers/${row.id}`}>{name}</Link>
                        ) : (
                          name
                        )}
                      </h2>
                      {body && <p>{body}</p>}
                      {socials.length > 0 && (
                        <div className="social-details">
                          {socials.map(([network, handle]) => (
                            <span key={network}>
                              <strong>{network}</strong>: {handle}
                            </span>
                          ))}
                        </div>
                      )}
                      {row.download_url && (
                        <a
                          className="text-link"
                          href={row.download_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open resource <ArrowDownToLine size={15} />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
          </div>
          <div className="pagination">
            <button
              disabled={pageNumber === 0 || loading}
              onClick={() => setPageNumber((n) => n - 1)}
            >
              Previous
            </button>
            <span>Page {pageNumber + 1}</span>
            <button
              disabled={!hasMore || loading}
              onClick={() => setPageNumber((n) => n + 1)}
            >
              Next
            </button>
          </div>
        </>
      ) : query ? (
        <div className="empty-state">
          <p>
            No {page.noun} match “{query}”. Try a different search.
          </p>
        </div>
      ) : (
        <DataPlaceholder
          description={`The ${page.noun} directory is ready. Add approved records to make this information visible to visitors.`}
          fields={page.fields}
        />
      )}
    </section>
  );
}
