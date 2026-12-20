import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import SiteLayout from "./components/layout/SiteLayout";
import AdminLayout from "./components/layout/AdminLayout";
import Loading from "./components/Loading";
import ChemistryEffects from "./components/ChemistryEffects";

const HomePage = lazy(() => import("./pages/HomePage"));
const DirectoryPage = lazy(() => import("./pages/DirectoryPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));
const AdminContentPage = lazy(() => import("./pages/AdminContentPage"));
const LecturerDetailPage = lazy(() => import("./pages/LecturerDetailPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

export default function App() {
  return (
    <Suspense fallback={<Loading label="Opening the department website" />}>
      <>
        <ChemistryEffects />
        <div className="app-content">
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="content/:kind" element={<AdminContentPage />} />
            </Route>
            <Route element={<SiteLayout />}>
              <Route index element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route
                path="/lecturers"
                element={<DirectoryPage kind="lecturers" />}
              />
              <Route path="/lecturers/:id" element={<LecturerDetailPage />} />
              <Route path="/staff" element={<DirectoryPage kind="staff" />} />
              <Route
                path="/executives"
                element={<DirectoryPage kind="executives" />}
              />
              <Route
                path="/representatives"
                element={<DirectoryPage kind="course_reps" />}
              />
              <Route
                path="/courses"
                element={<DirectoryPage kind="courses" />}
              />
              <Route
                path="/materials"
                element={<DirectoryPage kind="materials" />}
              />
              <Route path="/events" element={<EventsPage />} />
              <Route
                path="/announcements"
                element={<DirectoryPage kind="announcements" />}
              />
              <Route
                path="/gallery"
                element={<DirectoryPage kind="gallery_entries" />}
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </div>
      </>
    </Suspense>
  );
}
