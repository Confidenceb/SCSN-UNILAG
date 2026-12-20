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
        <div className="hero-content">
          <span className="hero-kicker">
            <span className="pulse-dot" /> DEPARTMENT OF CHEMISTRY · UNILAG
          </span>
          <h1>
            Curiosity is where
            <br />
            chemistry <em>begins.</em>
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
