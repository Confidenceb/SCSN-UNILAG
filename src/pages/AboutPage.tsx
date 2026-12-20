import { ArrowUpRight, FlaskConical, Microscope, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import DataPlaceholder from "../components/DataPlaceholder";

export default function AboutPage() {
  return (
    <section className="page-shell about-page">
      <div className="page-intro">
        <span className="eyebrow">ABOUT CHEMISTRY · UNILAG</span>
        <h1>
          A place to ask
          <br />
          <em>better questions.</em>
        </h1>
        <p>
          This is the digital home of Chemistry at the University of Lagos and
          the SCSN UNILAG community.
        </p>
      </div>
      <div className="about-callout">
        <span className="eyebrow">A NOTE ON OUR INFORMATION</span>
        <p>
          Department history, programmes, vision, mission and facilities will be
          published here once verified against the official department handbook.
          No unverified details are presented as fact.
        </p>
      </div>
      <div className="about-data-grid">
        {[
          [
            "Department history",
            "History, milestones and verified background from the department handbook.",
          ],
          [
            "Vision & mission",
            "Official vision and mission statements, transcribed from an approved source.",
          ],
          [
            "Academic programmes",
            "Programme names, degree information and approved curriculum details.",
          ],
          [
            "Facilities",
            "Verified laboratories, facilities and departmental resources.",
          ],
        ].map(([title, description]) => (
          <DataPlaceholder
            key={title}
            title={title}
            description={description}
            fields={[
              "Source: department handbook",
              "Status: awaiting verified content",
            ]}
          />
        ))}
      </div>
      <div className="about-pillars">
        <article>
          <FlaskConical />
          <span>01</span>
          <h2>Academic programmes</h2>
          <p>
            Verified programme information will be available when the department
            handbook is provided.
          </p>
          <Link to="/courses">
            Explore courses <ArrowUpRight size={15} />
          </Link>
        </article>
        <article>
          <Microscope />
          <span>02</span>
          <h2>People & facilities</h2>
          <p>
            Discover lecturers and the non-teaching staff supporting the
            department.
          </p>
          <Link to="/staff">
            Meet department staff <ArrowUpRight size={15} />
          </Link>
        </article>
        <article>
          <Sparkles />
          <span>03</span>
          <h2>Our community</h2>
          <p>
            A lasting platform for student learning, departmental activities and
            successive SCSN sessions.
          </p>
          <Link to="/executives">
            Explore SCSN <ArrowUpRight size={15} />
          </Link>
        </article>
      </div>
      <div className="credit-panel">
        <span className="eyebrow">A PLATFORM THAT CARRIES FORWARD</span>
        <h2>Built to grow with every session.</h2>
        <p>
          Created for the department today and designed to remain useful to the
          people who come next.
        </p>
        <strong>
          BUILT AND POWERED BY THE SYNERGISTS... 26/27 EXECUTIVE SESSION.
        </strong>
      </div>
    </section>
  );
}
