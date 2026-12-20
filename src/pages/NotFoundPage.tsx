import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return (
    <section className="page-shell not-found">
      <span className="eyebrow">404 · PAGE NOT FOUND</span>
      <h1>
        We couldn’t find
        <br />
        <em>that page.</em>
      </h1>
      <p>It may have moved, or the link may be incorrect.</p>
      <Link className="button button-green" to="/">
        Return home
      </Link>
    </section>
  );
}
