import { useState, useEffect, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { Loader2 } from "lucide-react";
import {
  Briefcase,
  Search,
  FileText,
  User,
  LayoutDashboard,
  Briefcase as JobsIcon,
  Users,
  ShieldCheck,
} from "lucide-react";

import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useOwnProfile } from "./hooks/useQueries";
import { GraminUserRole } from "./backend.d";
import { type Lang } from "./i18n";

import { LoginPage } from "./components/LoginPage";
import { RegisterPage } from "./components/RegisterPage";
import { AppLayout } from "./components/AppLayout";

// Jobseeker pages — lazy loaded to reduce initial bundle
const BrowseJobs = lazy(() => import("./components/jobseeker/BrowseJobs").then(m => ({ default: m.BrowseJobs })));
const MyApplications = lazy(() => import("./components/jobseeker/MyApplications").then(m => ({ default: m.MyApplications })));
const JobseekerProfile = lazy(() => import("./components/jobseeker/JobseekerProfile").then(m => ({ default: m.JobseekerProfile })));

// Employer pages — lazy loaded
const EmployerDashboard = lazy(() => import("./components/employer/EmployerDashboard").then(m => ({ default: m.EmployerDashboard })));
const MyJobs = lazy(() => import("./components/employer/MyJobs").then(m => ({ default: m.MyJobs })));
const Candidates = lazy(() => import("./components/employer/Candidates").then(m => ({ default: m.Candidates })));
const EmployerProfile = lazy(() => import("./components/employer/EmployerProfile").then(m => ({ default: m.EmployerProfile })));

// Admin pages — lazy loaded
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard").then(m => ({ default: m.AdminDashboard })));
const AdminUsers = lazy(() => import("./components/admin/AdminUsers").then(m => ({ default: m.AdminUsers })));
const AdminJobs = lazy(() => import("./components/admin/AdminJobs").then(m => ({ default: m.AdminJobs })));
const AdminApplications = lazy(() => import("./components/admin/AdminApplications").then(m => ({ default: m.AdminApplications })));

function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center py-20">
      <Loader2 size={28} className="animate-spin text-primary" />
    </div>
  );
}

// Dark mode default + persisted
function getInitialDark(): boolean {
  const stored = localStorage.getItem("gramin_dark_mode");
  if (stored !== null) return stored === "true";
  return true; // default dark
}

function getInitialLang(): Lang {
  const stored = localStorage.getItem("gramin_lang");
  if (stored === "hi" || stored === "en") return stored;
  return "en";
}

export default function App() {
  const { identity, clear, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: profile, isLoading: profileLoading } = useOwnProfile();

  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [isDark, setIsDark] = useState<boolean>(getInitialDark);
  const [activeView, setActiveView] = useState<string>("");

  // Persist dark mode and apply class
  useEffect(() => {
    localStorage.setItem("gramin_dark_mode", String(isDark));
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  // Persist lang
  useEffect(() => {
    localStorage.setItem("gramin_lang", lang);
  }, [lang]);

  // Set default view when profile loads
  useEffect(() => {
    if (!profile) return;
    if (!activeView) {
      switch (profile.role) {
        case GraminUserRole.jobseeker:
          setActiveView("browse");
          break;
        case GraminUserRole.employer:
          setActiveView("employer-dashboard");
          break;
        case GraminUserRole.admin:
          setActiveView("admin-dashboard");
          break;
      }
    }
  }, [profile, activeView]);

  function toggleLang() {
    setLang((l) => (l === "en" ? "hi" : "en"));
  }

  function toggleDark() {
    setIsDark((d) => !d);
  }

  // ─── Loading states ──────────────────────────────────────────────────────────
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  // ─── Not authenticated ───────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <>
        <LoginPage lang={lang} onToggleLang={toggleLang} />
        <Toaster />
      </>
    );
  }

  // ─── Loading profile ─────────────────────────────────────────────────────────
  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="animate-spin text-primary" />
          <p className="text-muted-foreground text-sm">
            {lang === "en" ? "Loading your profile..." : "प्रोफाइल लोड हो रही है..."}
          </p>
        </div>
      </div>
    );
  }

  // ─── No profile — registration ───────────────────────────────────────────────
  if (!profile) {
    return (
      <>
        <RegisterPage lang={lang} />
        <Toaster />
      </>
    );
  }

  // ─── Determine nav items & render based on role ───────────────────────────────
  const userInitial = profile.name?.charAt(0)?.toUpperCase() ?? "?";

  if (profile.role === GraminUserRole.jobseeker) {
    const navItems = [
      { id: "browse", label: lang === "en" ? "Browse Jobs" : "नौकरियां", icon: <Search size={14} /> },
      { id: "applications", label: lang === "en" ? "My Applications" : "मेरे आवेदन", icon: <FileText size={14} /> },
      { id: "profile", label: lang === "en" ? "Profile" : "प्रोफाइल", icon: <User size={14} /> },
    ];

    const currentView = activeView || "browse";

    return (
      <>
        <AppLayout
          lang={lang}
          onToggleLang={toggleLang}
          isDark={isDark}
          onToggleDark={toggleDark}
          onLogout={clear}
          userRole={GraminUserRole.jobseeker}
          userInitial={userInitial}
          navItems={navItems}
          activeView={currentView}
          onNavigate={setActiveView}
        >
          <Suspense fallback={<PageLoader />}>
            {currentView === "browse" && <BrowseJobs lang={lang} />}
            {currentView === "applications" && <MyApplications lang={lang} />}
            {currentView === "profile" && <JobseekerProfile lang={lang} />}
          </Suspense>
        </AppLayout>
        <Toaster />
      </>
    );
  }

  if (profile.role === GraminUserRole.employer) {
    const navItems = [
      { id: "employer-dashboard", label: lang === "en" ? "Dashboard" : "डैशबोर्ड", icon: <LayoutDashboard size={14} /> },
      { id: "my-jobs", label: lang === "en" ? "My Jobs" : "मेरी नौकरियां", icon: <JobsIcon size={14} /> },
      { id: "candidates", label: lang === "en" ? "Candidates" : "उम्मीदवार", icon: <Users size={14} /> },
      { id: "employer-profile", label: lang === "en" ? "Settings" : "सेटिंग्स", icon: <User size={14} /> },
    ];

    const currentView = activeView || "employer-dashboard";
    const displayName = profile.companyName || profile.name;

    return (
      <>
        <AppLayout
          lang={lang}
          onToggleLang={toggleLang}
          isDark={isDark}
          onToggleDark={toggleDark}
          onLogout={clear}
          userRole={GraminUserRole.employer}
          userInitial={userInitial}
          navItems={navItems}
          activeView={currentView}
          onNavigate={setActiveView}
        >
          <Suspense fallback={<PageLoader />}>
            {currentView === "employer-dashboard" && (
              <EmployerDashboard
                lang={lang}
                profileName={displayName}
                onNavigate={setActiveView}
              />
            )}
            {currentView === "my-jobs" && <MyJobs lang={lang} />}
            {currentView === "candidates" && <Candidates lang={lang} />}
            {currentView === "employer-profile" && <EmployerProfile lang={lang} />}
          </Suspense>
        </AppLayout>
        <Toaster />
      </>
    );
  }

  if (profile.role === GraminUserRole.admin) {
    const navItems = [
      { id: "admin-dashboard", label: lang === "en" ? "Dashboard" : "डैशबोर्ड", icon: <ShieldCheck size={14} /> },
      { id: "admin-users", label: lang === "en" ? "Users" : "उपयोगकर्ता", icon: <Users size={14} /> },
      { id: "admin-jobs", label: lang === "en" ? "Jobs" : "नौकरियां", icon: <Briefcase size={14} /> },
      { id: "admin-applications", label: lang === "en" ? "Applications" : "आवेदन", icon: <FileText size={14} /> },
    ];

    const currentView = activeView || "admin-dashboard";

    return (
      <>
        <AppLayout
          lang={lang}
          onToggleLang={toggleLang}
          isDark={isDark}
          onToggleDark={toggleDark}
          onLogout={clear}
          userRole={GraminUserRole.admin}
          userInitial={userInitial}
          navItems={navItems}
          activeView={currentView}
          onNavigate={setActiveView}
        >
          <Suspense fallback={<PageLoader />}>
            {currentView === "admin-dashboard" && (
              <AdminDashboard lang={lang} onNavigate={setActiveView} />
            )}
            {currentView === "admin-users" && <AdminUsers lang={lang} />}
            {currentView === "admin-jobs" && <AdminJobs lang={lang} />}
            {currentView === "admin-applications" && <AdminApplications lang={lang} />}
          </Suspense>
        </AppLayout>
        <Toaster />
      </>
    );
  }

  // Fallback
  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">{lang === "en" ? "Unknown role" : "अज्ञात भूमिका"}</p>
      </div>
      <Toaster />
    </>
  );
}
