import { ArrowUpRight, FlaskConical, Microscope, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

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
      <article className="about-callout">
        <span className="eyebrow">HISTORICAL BACKGROUND</span>
        <p>
          The Faculty of Science was established in October 1964 with the
          Schools of Biological Sciences and Mathematical & Physical Sciences.
          The Department of Chemistry was one of its foundation departments and
          graduated its first B.Sc. Honours students in 1967.
        </p>
      </article>

      <div className="about-content-grid">
        <article>
          <span className="eyebrow">PHILOSOPHY OF THE DEGREE PROGRAMME</span>
          <p>
            The Bachelor of Science programmes in Chemistry and Industrial
            Chemistry provide adequate exposure across Chemistry and relevant
            courses in Mathematics, Physics, Computer Science and Chemical
            Engineering. Graduates are prepared for industry, agriculture,
            environmental management, research and teaching, as well as
            self-employment and entrepreneurial opportunities.
          </p>
        </article>
        <article>
          <span className="eyebrow">STRUCTURE OF THE DEPARTMENT</span>
          <p>
            The Department offers undergraduate and postgraduate programmes
            leading to B.Sc., M.Sc., M.Phil. and Ph.D. degrees. It supports
            research across analytical, environmental, applied, bio-organic,
            inorganic, bio-inorganic, organometallic, organic and physical
            chemistry, with emerging work in nanochemistry and materials
            science.
          </p>
        </article>
      </div>

      <article className="about-objectives">
        <span className="eyebrow">OBJECTIVES OF THE DEGREE PROGRAMME</span>
        <ol>
          <li>
            Provide instruction and facilities for acquiring knowledge in
            Chemistry and Industrial Chemistry.
          </li>
          <li>
            Make these facilities accessible to qualified learners and encourage
            learning without discrimination.
          </li>
          <li>
            Give students academic and technical knowledge for industry,
            government agencies, research institutes and academia.
          </li>
          <li>
            Produce graduates who understand core Chemistry concepts and can
            adapt to national and international contexts.
          </li>
          <li>
            Develop high-quality graduates with entrepreneurial instincts who
            can create innovations and establish start-ups or R&D units.
          </li>
        </ol>
      </article>
      <div className="about-pillars">
        <article>
          <FlaskConical />
          <span>01</span>
          <h2>Academic programmes</h2>
          <p>
            B.Sc. programmes in Chemistry and Industrial Chemistry, plus M.Sc., M.Phil. and Ph.D. postgraduate programmes.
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
            Excellent teaching laboratories and modern research facilities support academic and technical work across the department.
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
