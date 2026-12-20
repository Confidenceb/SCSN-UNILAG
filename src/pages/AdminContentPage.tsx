import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Check, Pencil, Trash2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Loading from "../components/Loading";
import { supabase } from "../lib/supabase";

type Field = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "checkbox" | "select";
  required?: boolean;
};

type ContentConfig = {
  label: string;
  table: string;
  fields: Field[];
  heading: string;
  permission: string;
};

const configs: Record<string, ContentConfig> = {
  lecturers: {
    label: "Lecturers",
    table: "lecturers",
    permission: "manage.lecturers",
    heading: "Lecturer profiles",
    fields: [
      { name: "full_name", label: "Full name", required: true },
      { name: "qualification", label: "Qualification" },
      { name: "designation", label: "Academic designation" },
      { name: "specialization", label: "Specialisation" },
      {
        name: "research_details",
        label: "Research details / biography",
        type: "textarea",
      },
      { name: "biography", label: "Biography", type: "textarea" },
      { name: "official_email", label: "Official email" },
      { name: "profile_url", label: "Official profile URL" },
      { name: "status", label: "Status", required: true },
    ],
  },
  executives: {
    label: "Executives",
    table: "executives",
    permission: "manage.executives",
    heading: "SCSN executives",
    fields: [
      { name: "full_name", label: "Full name", required: true },
      { name: "position", label: "Position / portfolio", required: true },
      { name: "nickname", label: "Nickname" },
      { name: "level_text", label: "Academic level" },
      { name: "birthday", label: "Birthday" },
      { name: "hobbies", label: "Hobbies", type: "textarea" },
      { name: "instagram", label: "Instagram handle" },
      { name: "tiktok", label: "TikTok handle" },
      { name: "linkedin", label: "LinkedIn name / URL" },
      { name: "x_handle", label: "X handle" },
      { name: "biography", label: "Biography", type: "textarea" },
      { name: "status", label: "Status", required: true },
    ],
  },
  staff: {
    label: "Non-teaching staff",
    table: "non_teaching_staff",
    permission: "manage.non_teaching_staff",
    heading: "Non-teaching staff",
    fields: [
      { name: "full_name", label: "Full name", required: true },
      { name: "role_title", label: "Role or title" },
      { name: "unit", label: "Departmental unit" },
      { name: "biography", label: "Biography", type: "textarea" },
      { name: "official_email", label: "Official email" },
      { name: "status", label: "Status", required: true },
    ],
  },
  courses: {
    label: "Courses",
    table: "courses",
    permission: "manage.courses",
    heading: "Course catalogue",
    fields: [
      { name: "program_id", label: "Programme", type: "select", required: true },
      { name: "level_id", label: "Level", type: "select", required: true },
      { name: "course_code", label: "Course code", required: true },
      { name: "title", label: "Course title", required: true },
      { name: "credit_units", label: "Credit units", type: "number", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "status", label: "Status", required: true },
    ],
  },
  announcements: {
    label: "Announcements",
    table: "announcements",
    permission: "manage.announcements",
    heading: "Announcements",
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "slug", label: "URL slug", required: true },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "body", label: "Full announcement", type: "textarea" },
      { name: "category", label: "Category" },
      { name: "is_featured", label: "Featured", type: "checkbox" },
      { name: "status", label: "Status", required: true },
    ],
  },
  events: {
    label: "Events",
    table: "events",
    permission: "manage.events",
    heading: "Events and activities",
    fields: [
      { name: "title", label: "Event title", required: true },
      { name: "slug", label: "URL slug", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "starts_at", label: "Start date and time" },
      { name: "ends_at", label: "End date and time" },
      { name: "venue", label: "Venue" },
      { name: "category", label: "Category" },
      { name: "highlights", label: "Highlights", type: "textarea" },
      { name: "outcomes", label: "Outcomes", type: "textarea" },
      { name: "status", label: "Status", required: true },
    ],
  },
  gallery: {
    label: "Gallery",
    table: "gallery_entries",
    permission: "manage.gallery_entries",
    heading: "Gallery entries",
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "caption", label: "Caption", type: "textarea" },
      { name: "category", label: "Category" },
      { name: "alt_text", label: "Image description" },
      { name: "status", label: "Status", required: true },
    ],
  },
};

export default function AdminContentPage() {
  const { kind = "lecturers" } = useParams();
  const config = configs[kind] ?? configs.lecturers;
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [draft, setDraft] = useState<Record<string, unknown>>({
    status: "draft",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [programOptions, setProgramOptions] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [levelOptions, setLevelOptions] = useState<
    Array<{ id: string; name: string; program_id: string }>
  >([]);

  async function loadRows() {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from(config.table)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    setRows((data ?? []) as Record<string, unknown>[]);
    if (error) setMessage(error.message);
    setLoading(false);
  }

  useEffect(() => {
    setDraft({ status: "draft" });
    setEditingId(null);
    void loadRows();
    setProgramOptions([]);
    setLevelOptions([]);
    if (kind !== "courses" || !supabase) return;
    void Promise.all([
      supabase.from("academic_programs").select("id,name").order("name"),
      supabase
        .from("levels")
        .select("id,name,program_id")
        .order("sort_order"),
    ]).then(([programResult, levelResult]) => {
      if (programResult.error || levelResult.error) {
        setMessage("Course programme options could not be loaded.");
        return;
      }
      setProgramOptions(programResult.data ?? []);
      setLevelOptions(levelResult.data ?? []);
    });
  }, [config.table, kind]);

  function updateField(field: Field, value: unknown) {
    setDraft((current) => ({
      ...current,
      [field.name]: value,
      ...(field.name === "program_id" ? { level_id: "" } : {}),
    }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setUploading(Boolean(selectedFile));
    setMessage("");
    const payload = { ...draft };

    if (kind === "executives") {
      const hobbiesValue = payload.hobbies;
      payload.hobbies =
        typeof hobbiesValue === "string"
          ? hobbiesValue
              .split(",")
              .map((item: string) => item.trim())
              .filter(Boolean)
          : Array.isArray(hobbiesValue)
            ? hobbiesValue
            : [];

      const currentSocials =
        typeof payload.socials === "object" && payload.socials !== null
          ? (payload.socials as Record<string, unknown>)
          : {};
      payload.socials = {
        ...currentSocials,
        ...(typeof payload.instagram === "string" && payload.instagram
          ? { instagram: payload.instagram }
          : {}),
        ...(typeof payload.tiktok === "string" && payload.tiktok
          ? { tiktok: payload.tiktok }
          : {}),
        ...(typeof payload.linkedin === "string" && payload.linkedin
          ? { linkedin: payload.linkedin }
          : {}),
        ...(typeof payload.x_handle === "string" && payload.x_handle
          ? { x: payload.x_handle }
          : {}),
      };
      delete payload.instagram;
      delete payload.tiktok;
      delete payload.linkedin;
      delete payload.x_handle;

      if (!payload.session_id) {
        const { data: session } = await supabase
          .from("executive_sessions")
          .select("id")
          .eq("status", "published")
          .order("is_featured", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (session?.id) payload.session_id = session.id;
      }
    }

    if (selectedFile) {
      const folder =
        kind === "lecturers"
          ? "lecturers"
          : kind === "staff"
            ? "non-teaching-staff"
            : kind === "executives"
              ? "executives"
              : kind === "events"
                ? "events"
                : "gallery";
      const field =
        kind === "lecturers" || kind === "staff" || kind === "executives"
          ? "photo_path"
          : kind === "events"
            ? "cover_image_path"
            : "storage_path";
      const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const storagePath = `${folder}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("public-media")
        .upload(storagePath, selectedFile, {
          cacheControl: "3600",
          upsert: false,
        });
      if (uploadError) {
        setMessage(uploadError.message);
        setSaving(false);
        setUploading(false);
        return;
      }
      payload[field] = storagePath;
      setSelectedFile(null);
    }
    if (
      payload.status !== "draft" &&
      payload.status !== "published" &&
      payload.status !== "archived"
    ) {
      payload.status = "draft";
    }

    const result = editingId
      ? await supabase.from(config.table).update(payload).eq("id", editingId)
      : await supabase.from(config.table).insert(payload);

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setMessage(editingId ? "Changes saved." : "Record created.");
      setDraft({ status: "draft" });
      setEditingId(null);
      await loadRows();
    }
    setSaving(false);
    setUploading(false);
  }

  function edit(row: Record<string, unknown>) {
    setEditingId(String(row.id));
    const socials =
      typeof row.socials === "object" && row.socials !== null
        ? (row.socials as Record<string, unknown>)
        : {};
    setDraft({
      ...row,
      ...(kind === "executives"
        ? {
            hobbies: Array.isArray(row.hobbies) ? row.hobbies.join(", ") : "",
            instagram:
              typeof socials.instagram === "string" ? socials.instagram : "",
            tiktok: typeof socials.tiktok === "string" ? socials.tiktok : "",
            linkedin:
              typeof socials.linkedin === "string" ? socials.linkedin : "",
            x_handle: typeof socials.x === "string" ? socials.x : "",
          }
        : {}),
    });
    setMessage("");
  }

  async function remove(row: Record<string, unknown>) {
    if (!supabase) return;
    const name = String(row.full_name ?? row.title ?? "this record");
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    const { error } = await supabase
      .from(config.table)
      .delete()
      .eq("id", row.id);
    if (error) setMessage(error.message);
    else {
      setMessage("Record deleted.");
      await loadRows();
    }
  }

  return (
    <>
      <header className="admin-topbar">
        <div>
          <span className="eyebrow">CONTENT MANAGEMENT</span>
          <h1>{config.heading}</h1>
        </div>
        <Link className="text-link" to="/admin">
          <ArrowLeft size={16} /> Overview
        </Link>
      </header>

      {message && (
        <p className="admin-message" role="status">
          {message}
        </p>
      )}

      <section className="admin-editor-grid">
        <form className="admin-editor" onSubmit={save}>
          <div className="admin-editor-heading">
            <div>
              <span className="eyebrow">
                {editingId ? "EDIT RECORD" : "NEW RECORD"}
              </span>
              <h2>
                {editingId
                  ? "Update details"
                  : `Add ${config.label.toLowerCase()}`}
              </h2>
            </div>
            {editingId && (
              <button
                type="button"
                className="admin-reset"
                onClick={() => {
                  setEditingId(null);
                  setDraft({ status: "draft" });
                }}
              >
                Cancel
              </button>
            )}
          </div>

          {(kind === "lecturers" ||
            kind === "staff" ||
            kind === "executives" ||
            kind === "events" ||
            kind === "gallery") && (
            <label className="admin-field">
              <span>
                {kind === "events"
                  ? "Event cover image"
                  : kind === "gallery"
                    ? "Gallery image"
                    : "Profile photograph"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(event) =>
                  setSelectedFile(event.target.files?.[0] ?? null)
                }
              />
            </label>
          )}

          {config.fields.map((field) => {
            const value = draft[field.name];
            if (field.type === "checkbox") {
              return (
                <label className="admin-checkbox" key={field.name}>
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(event) =>
                      updateField(field, event.target.checked)
                    }
                  />
                  <span>{field.label}</span>
                </label>
              );
            }
            if (field.name === "status") {
              return (
                <label className="admin-field" key={field.name}>
                  <span>{field.label}</span>
                  <select
                    value={typeof value === "string" ? value : "draft"}
                    required
                    onChange={(event) => updateField(field, event.target.value)}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
              );
            }
            if (field.type === "textarea") {
              return (
                <label className="admin-field" key={field.name}>
                  <span>{field.label}</span>
                  <textarea
                    value={typeof value === "string" ? value : ""}
                    required={field.required}
                    onChange={(event) => updateField(field, event.target.value)}
                  />
                </label>
              );
            }
            if (field.type === "select") {
              const options: Array<{
                id: string;
                name: string;
                program_id?: string;
              }> =
                field.name === "program_id"
                  ? programOptions.map((program) => ({ ...program }))
                  : levelOptions.filter(
                      (level) => level.program_id === String(draft.program_id ?? ""),
                    );
              return (
                <label className="admin-field" key={field.name}>
                  <span>{field.label}</span>
                  <select
                    value={typeof value === "string" ? value : ""}
                    required={field.required}
                    disabled={options.length === 0}
                    onChange={(event) => updateField(field, event.target.value)}
                  >
                    <option value="">
                      {options.length ? `Choose ${field.label.toLowerCase()}` : "No options available"}
                    </option>
                    {options.map((option) => (
                      <option key={option.id} value={option.id}>
                        {field.name === "program_id"
                          ? option.name
                          : `${option.name} · ${programOptions.find((program) => program.id === (option as { program_id?: string }).program_id)?.name ?? "Programme"}`}
                      </option>
                    ))}
                  </select>
                </label>
              );
            }
            return (
              <label className="admin-field" key={field.name}>
                <span>{field.label}</span>
                <input
                  type={field.type === "number" ? "number" : "text"}
                  value={
                    typeof value === "string" || typeof value === "number"
                      ? String(value)
                      : ""
                  }
                  required={field.required}
                  onChange={(event) =>
                    updateField(
                      field,
                      field.type === "number"
                        ? Number(event.target.value)
                        : event.target.value,
                    )
                  }
                />
              </label>
            );
          })}

          <button className="button button-green admin-save" disabled={saving}>
            <Check size={16} />{" "}
            {saving
              ? uploading
                ? "Uploading…"
                : "Saving…"
              : editingId
                ? "Save changes"
                : "Create record"}
          </button>
        </form>

        <section className="admin-list">
          <div className="admin-list-heading">
            <span>RECORDS</span>
            <small>{rows.length} shown</small>
          </div>
          {loading ? (
            <Loading label="Loading records" />
          ) : rows.length ? (
            <div className="admin-record-list">
              {rows.map((row) => (
                <article className="admin-record" key={String(row.id)}>
                  <div>
                    <h3>{String(row.full_name ?? row.title ?? "Untitled")}</h3>
                    {kind === "courses" && typeof row.course_code === "string" && (
                      <small>
                        {String(row.course_code)} · {String(row.credit_units)} units
                      </small>
                    )}
                    <p>{String(row.status ?? "draft")}</p>
                  </div>
                  <div className="admin-record-actions">
                    <button
                      type="button"
                      aria-label="Edit record"
                      onClick={() => edit(row)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete record"
                      onClick={() => void remove(row)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No records have been added yet.</p>
            </div>
          )}
        </section>
      </section>
    </>
  );
}
