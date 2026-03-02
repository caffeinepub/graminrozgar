import { Briefcase, Users, CheckCircle, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ApplicationStatus, JobStatus } from "../../backend.d";
import { useOwnJobs, useAllApplications } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";

interface EmployerDashboardProps {
  lang: Lang;
  profileName: string;
  onNavigate: (view: string) => void;
}

export function EmployerDashboard({ lang, profileName, onNavigate }: EmployerDashboardProps) {
  const t = useTranslation(lang);
  const { data: ownJobs, isLoading: jobsLoading } = useOwnJobs();
  const { data: allApps } = useAllApplications();

  const activeJobsCount = ownJobs?.filter((j) => j.status === JobStatus.active).length ?? 0;
  const ownJobIds = new Set(ownJobs?.map((j) => j.id.toString()) ?? []);
  const ownApps = allApps?.filter((a) => ownJobIds.has(a.jobId.toString())) ?? [];
  const totalApplicants = ownApps.length;
  const shortlistedCount = ownApps.filter((a) => a.status === ApplicationStatus.shortlisted).length;

  const stats = [
    {
      id: "active",
      icon: Briefcase,
      color: "text-blue-400 bg-blue-500/15",
      label: t("activeJobs"),
      value: activeJobsCount,
      onClick: () => onNavigate("my-jobs"),
    },
    {
      id: "applicants",
      icon: Users,
      color: "text-primary bg-primary/15",
      label: t("totalApplicants"),
      value: totalApplicants,
      onClick: () => onNavigate("candidates"),
    },
    {
      id: "shortlisted",
      icon: CheckCircle,
      color: "text-purple-400 bg-purple-500/15",
      label: t("shortlisted"),
      value: shortlistedCount,
      onClick: () => onNavigate("candidates"),
    },
  ];

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto fade-in">
      {/* Welcome */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
          <TrendingUp size={14} />
          {lang === "en" ? "Welcome back" : "स्वागत है"}
        </div>
        <h2 className="font-syne font-bold text-2xl text-foreground">
          {profileName}
        </h2>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <button
            type="button"
            key={stat.id}
            onClick={stat.onClick}
            className="glass-card rounded-2xl p-5 text-left hover:border-primary/30 transition-all group"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              <stat.icon size={20} />
            </div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium mb-1">
              {stat.label}
            </p>
            {jobsLoading ? (
              <Skeleton className="h-8 w-12 rounded-lg" />
            ) : (
              <p className="font-syne font-bold text-3xl text-foreground group-hover:text-primary transition-colors">
                {stat.value}
              </p>
            )}
          </button>
        ))}
      </div>

      {/* Recent jobs */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-syne font-semibold text-base text-foreground">
            {lang === "en" ? "Recent Jobs" : "हालिया नौकरियां"}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("my-jobs")}
            className="text-xs text-primary hover:underline"
          >
            {lang === "en" ? "View all →" : "सभी देखें →"}
          </button>
        </div>

        {jobsLoading ? (
          <div className="space-y-3">
            {[1, 2].map((n) => <Skeleton key={n} className="h-16 rounded-xl" />)}
          </div>
        ) : !ownJobs || ownJobs.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center">
            <p className="text-muted-foreground text-sm mb-3">{t("noJobs")}</p>
            <button
              type="button"
              onClick={() => onNavigate("my-jobs")}
              className="text-xs text-primary hover:underline"
            >
              {t("postNewJob")} →
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {ownJobs.slice(0, 3).map((job) => (
              <div
                key={job.id.toString()}
                className="glass-card rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-sm text-foreground">{job.title}</p>
                  <p className="text-xs text-muted-foreground">{job.location}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    ₹{job.salary.toString()}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      job.status === JobStatus.active
                        ? "status-active"
                        : "status-closed"
                    }`}
                  >
                    {job.status === JobStatus.active ? t("statusActive") : t("statusClosed")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
