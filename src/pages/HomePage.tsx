import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  FlaskConical,
  GraduationCap,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import ContentFeed from "../components/ContentFeed";

const shortcuts = [
  {
    icon: GraduationCap,
    label: "Courses",
    note: "Explore the curriculum",
    to: "/courses",
    number: "01",
  },
  {
    icon: BookOpen,
    label: "Study materials",
    note: "Find learning resources",
    to: "/materials",
    number: "02",
  },
  {
    icon: UsersRound,
    label: "Our people",
    note: "Meet staff and students",
    to: "/lecturers",
    number: "03",
  },
  {
    icon: FlaskConical,
    label: "Events & activity",
    note: "See what’s happening",
    to: "/events",
    number: "04",
  },
  {
    icon: UsersRound,
    label: "Non-teaching staff",
    note: "Meet department support staff",
    to: "/staff",
    number: "05",
  },
  {
    icon: GraduationCap,
    label: "Course representatives",
    note: "Browse by level and course",
    to: "/representatives",
    number: "06",
  },
  {
    icon: ArrowUpRight,
    label: "Announcements",
    note: "Notices and deadlines",
    to: "/announcements",
    number: "07",
  },
  {
    icon: BookOpen,
    label: "Gallery",
    note: "Department activity archive",
    to: "/gallery",
    number: "08",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="bubble-field" aria-hidden="true">
          <span className="bubble bubble-a" />
          <span className="bubble bubble-b" />
          <span className="bubble bubble-c" />
          <span className="bubble bubble-d" />
          <span className="bubble bubble-e" />
          <span className="bubble bubble-f" />
          <span className="bubble bubble-g" />
          <span className="bubble bubble-h" />
          <div className="molecule molecule-one">
            <i />
            <i />
            <i />
            <b />
          </div>
          <div className="molecule molecule-two">
            <i />
            <i />
            <b />
          </div>
        </div>
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="hero-lab" aria-hidden="true">
          <svg className="lab-illustration" viewBox="0 0 420 430" fill="none">
            <path className="lab-glass" d="M129 54h54m-38 0v126L80 319a25 25 0 0 0 22 37h109a25 25 0 0 0 22-37l-65-139V54" />
            <path className="lab-liquid" d="M105 282c20-8 38 5 58 0 16-4 29-5 42 0l20 37a22 22 0 0 1-20 33h-103a22 22 0 0 1-20-33l23-37Z" />
            <path className="lab-glass" d="M104 277c28-13 60 14 89 0 13-6 25-7 35-2" />
            <circle className="lab-bubble" cx="136" cy="310" r="5" />
            <circle className="lab-bubble" cx="163" cy="328" r="3" />
            <circle className="lab-bubble" cx="192" cy="302" r="4" />
            <path className="lab-glass" d="M285 111h42m-31 0v98l-40 89a21 21 0 0 0 19 30h62a21 21 0 0 0 19-30l-40-89v-98" />
            <path className="lab-liquid" d="M280 269c12-5 25 4 38 0 5-2 10-2 14 0l16 35a18 18 0 0 1-16 25h-57a18 18 0 0 1-16-25l21-35Z" />
            <path className="lab-glass" d="M265 264c23-10 49 12 76 0" />
            <path className="lab-glass lab-stand" d="M253 357h126m-107 0v18m88-18v18m-105 0h122" />
            <path className="lab-bond" d="m67 118 32-18 31 18v36l-31 18-32-18v-36Z" />
            <circle className="lab-atom" cx="67" cy="118" r="5" />
            <circle className="lab-atom" cx="99" cy="100" r="5" />
            <circle className="lab-atom" cx="130" cy="118" r="5" />
            <circle className="lab-atom" cx="130" cy="154" r="5" />
            <circle className="lab-atom" cx="99" cy="172" r="5" />
            <circle className="lab-atom" cx="67" cy="154" r="5" />
          </svg>
          <div className="hero-equation hero-equation-one">2H₂ + O₂ <span>→</span> 2H₂O</div>
          <div className="hero-equation hero-equation-two">C₆H₁₂O₆ <span>⇌</span> 2C₂H₅OH + 2CO₂</div>
        </div>
        <div className="hero-content">
          <span className="hero-kicker">
            <span className="pulse-dot" /> DEPARTMENT OF CHEMISTRY · UNILAG
          </span>
          <h1>
            <span className="hero-title-line">Curiosity is where</span>
            <br />
            <span className="hero-title-line">
              chemistry <em>begins.</em>
            </span>
          </h1>
          <p>
            A shared home for the people, ideas and discoveries shaping our
            department and the SCSN UNILAG community.
          </p>
          <div className="hero-actions">
            <Link className="button button-light" to="/about">
              Discover our department <ArrowUpRight size={17} />
            </Link>
            <a className="hero-scroll" href="#discover">
              <ArrowDown size={16} /> Explore the site
            </a>
          </div>
        </div>
        <div className="hero-note">
          <span>LEARN</span>
          <i /> <span>CONNECT</span>
          <i /> <span>DISCOVER</span>
        </div>
        <div className="hero-index">
          01 <span>/</span> 04
        </div>
      </section>
      <section className="welcome-strip" id="discover">
        <div className="welcome-label">
          WELCOME TO
          <br />
          OUR COMMUNITY
        </div>
        <p>Learning, research and community for Chemistry at UNILAG.</p>
        <Link
          className="round-link"
          to="/about"
          aria-label="Learn about the department"
        >
          <ArrowUpRight />
        </Link>
      </section>
      <section
        className="information-section"
        aria-labelledby="information-title"
      >
        <div className="information-inner">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE DEPARTMENT, AT A GLANCE</span>
              <h2 id="information-title">
                Useful information, all in one place.
              </h2>
            </div>
            <p className="section-aside">
              Browse people, academics and community updates. Official details
              will be added from verified department sources.
            </p>
          </div>
          <div className="information-grid">
            <Link to="/lecturers">
              <span>PEOPLE</span>
              <strong>Lecturers</strong>
              <small>Academic staff directory</small>
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/staff">
              <span>PEOPLE</span>
              <strong>Non-teaching staff</strong>
              <small>Department support staff</small>
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/representatives">
              <span>STUDENT COMMUNITY</span>
              <strong>Course representatives</strong>
              <small>Browse by level and course</small>
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/courses">
              <span>ACADEMICS</span>
              <strong>Courses</strong>
              <small>Course directory</small>
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/materials">
              <span>ACADEMICS</span>
              <strong>Study resources</strong>
              <small>Notes, slides and guides</small>
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/announcements">
              <span>UPDATES</span>
              <strong>Announcements</strong>
              <small>Notices and deadlines</small>
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/events">
              <span>COMMUNITY</span>
              <strong>Events &amp; activities</strong>
              <small>Upcoming and past moments</small>
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/gallery">
              <span>COMMUNITY</span>
              <strong>Gallery</strong>
              <small>Department activity archive</small>
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <p className="verification-note">
            <span className="verification-dot" /> Verified departmental history,
            programmes and staff details will be published after review of the
            official handbook.
          </p>
        </div>
      </section>
      <section
        className="wayfinding-section"
        aria-labelledby="wayfinding-title"
      >
        <div className="information-inner">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE CHEMISTRY · UNILAG</span>
              <h2 id="wayfinding-title">Find your way around.</h2>
            </div>
            <p className="section-aside">
              Go straight to the people, learning resources and activities
              you’re looking for.
            </p>
          </div>
          <div className="shortcut-grid">
            {shortcuts.map(({ icon: Icon, label, note, to, number }) => (
              <Link className="shortcut-card" to={to} key={to}>
                <div className="shortcut-top">
                  <span>{number}</span>
                  <Icon size={20} strokeWidth={1.6} />
                </div>
                <h3>{label}</h3>
                <p>{note}</p>
                <ArrowUpRight className="shortcut-arrow" size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="session-banner">
        <div>
          <span className="eyebrow">SCSN UNILAG · 2026/2027</span>
          <h2>
            The Synergists<span>...</span>
          </h2>
          <p>
            A new chapter of connection, learning and shared momentum. Explore
            the executive team and their activities.
          </p>
          <Link className="text-link text-link-light" to="/executives">
            Meet the executives <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="session-seal" aria-hidden="true">
          <span>SCSN</span>
          <strong>
            26
            <br />
            27
          </strong>
          <small>THE SYNERGISTS</small>
        </div>
      </section>
      <div className="content-feeds">
        <ContentFeed
          title="Latest notices"
          table="announcements"
          href="/announcements"
          emptyLabel="No published announcements yet."
        />
        <ContentFeed
          title="Coming together"
          table="events"
          href="/events"
          emptyLabel="Upcoming events will appear here."
        />
        <ContentFeed
          title="Keep learning"
          table="materials"
          href="/materials"
          emptyLabel="Approved learning resources will appear here."
        />
      </div>
      <section className="home-about">
        <div>
          <span className="eyebrow">BUILT FOR THE COMMUNITY</span>
          <h2>
            One department.
            <br />
            <em>Many possibilities.</em>
          </h2>
        </div>
        <div>
          <p>
            Find academic information, meet the people behind our community, and
            revisit the moments that bring us together. This platform grows with
            every class and executive session.
          </p>
          <Link className="text-link" to="/about">
            More about us <ArrowUpRight size={16} />
          </Link>
          <strong className="home-credit">
            BUILT AND POWERED BY THE SYNERGISTS... 26/27 EXECUTIVE SESSION.
          </strong>
        </div>
      </section>
    </>
  );
}
