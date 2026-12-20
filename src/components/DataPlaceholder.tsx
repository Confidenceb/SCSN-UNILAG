import { ClipboardList } from "lucide-react";

export default function DataPlaceholder({
  title = "Verified information will appear here",
  description,
  fields,
  compact = false,
}: {
  title?: string;
  description: string;
  fields: string[];
  compact?: boolean;
}) {
  return (
    <div
      className={compact ? "data-placeholder is-compact" : "data-placeholder"}
    >
      <div className="placeholder-heading">
        <span className="placeholder-icon">
          <ClipboardList size={19} />
        </span>
        <div>
          <span className="eyebrow">CONTENT PLACEHOLDER</span>
          <h2>{title}</h2>
        </div>
      </div>
      <p>{description}</p>
      <div className="placeholder-fields" aria-label="Information to be added">
        {fields.map((field) => (
          <span key={field}>{field}</span>
        ))}
      </div>
      <small>To be completed from approved department or SCSN records.</small>
    </div>
  );
}
