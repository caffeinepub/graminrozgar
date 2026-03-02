import { Users, Briefcase, FileText, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlatformStats } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";

interface AdminDashboardProps {
  lang: Lang;
  onNavigate: (view: string) => void;
}

export function AdminDashboard({ lang, onNavigate }: AdminDashboardProps) {
  const t = useTranslation(lang);
  const { data: stats, isLoading } = usePlatformStats();

  const [totalUsers, totalJobs, totalApps] = stats ?? [BigInt(0), BigInt(0), BigInt(0)];

  const statCards = [
    {
      id: "users",
      icon: Users,
      color: "text-blue-400 bg-blue-500/15",
      label: t("totalUsers"),
      value: totalUsers.toString(),
      nav: "admin-users",
    },
    {
      id: "jobs",
      icon: Briefcase,
      color: "text-primary bg-primary/15",
      label: t("totalJobs"),
      value: totalJobs.toString(),
      nav: "admin-jobs",
    },
    {
      id: "apps",
      icon: FileText,
      color: "text-purple-400 bg-purple-500/15",
      label: t("totalApplications"),
      value: totalApps.toString(),
      nav: "admin-applications",
    },
  ];

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-primary text-sm mb-1">
          <ShieldCheck size={16} />
          {lang === "en" ? "Admin Control" : "एडमिन नियंत्रण"}
        </div>
        <h2 className="font-syne font-bold text-2xl text-foreground">{t("dashboard")}</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {statCards.map((stat) => (
          <button
            type="button"
            key={stat.id}
            onClick={() => onNavigate(stat.nav)}
            className="glass-card rounded-2xl p-5 text-left hover:border-primary/30 transition-all group"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              <stat.icon size={20} />
            </div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium mb-1">
              {stat.label}
            </p>
            {isLoading ? (
              <Skeleton className="h-8 w-14 rounded-lg" />
            ) : (
              <p className="font-syne font-bold text-3xl text-foreground group-hover:text-primary transition-colors">
                {stat.value}
              </p>
            )}
          </button>
        ))}
      </div>

      {/* Quick links */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-syne font-semibold text-sm text-foreground mb-4">
          {lang === "en" ? "Quick Actions" : "त्वरित कार्रवाई"}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {[
            { id: "admin-users", label: t("users"), icon: "👥" },
            { id: "admin-jobs", label: t("jobs"), icon: "💼" },
            { id: "admin-applications", label: t("applications"), icon: "📋" },
          ].map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="flex items-center gap-2 p-3 rounded-xl bg-muted/30 hover:bg-primary/10 border border-border/30 hover:border-primary/30 transition-all text-sm text-foreground"
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
