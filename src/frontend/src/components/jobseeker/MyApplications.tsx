import { FileText, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ApplicationStatus } from "../../backend.d";
import { useOwnApplications } from "../../hooks/useQueries";
import { type Lang, type TKey, useTranslation } from "../../i18n";

interface MyApplicationsProps {
  lang: Lang;
}

function StatusBadge({ status, t }: { status: ApplicationStatus; t: (k: TKey) => string }) {
  const config = {
    [ApplicationStatus.applied]: { cls: "status-applied", label: t("statusApplied") },
    [ApplicationStatus.shortlisted]: { cls: "status-shortlisted", label: t("statusShortlisted") },
    [ApplicationStatus.rejected]: { cls: "status-rejected", label: t("statusRejected") },
  };
  const { cls, label } = config[status] ?? config[ApplicationStatus.applied];
  return (
    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${cls}`}>
      {label}
    </span>
  );
}

function formatDate(ns: bigint): string {
  const ms = Number(ns / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function MyApplications({ lang }: MyApplicationsProps) {
  const t = useTranslation(lang);
  const { data: applications, isLoading } = useOwnApplications();

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto fade-in">
      <div className="mb-6">
        <h2 className="font-syne font-bold text-2xl text-foreground flex items-center gap-2">
          <FileText size={22} className="text-primary" />
          {t("myApplications")}
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          {lang === "en" ? "Track your job applications" : "अपने आवेदन ट्रैक करें"}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => <Skeleton key={n} className="h-20 rounded-2xl" />)}
        </div>
      ) : !applications || applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="text-5xl mb-4">📋</span>
          <h3 className="font-syne font-semibold text-lg text-foreground mb-2">
            {t("noApplications")}
          </h3>
          <p className="text-muted-foreground text-sm">{t("noApplicationsDesc")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div
              key={app.id.toString()}
              className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-muted-foreground">{t("appliedFor")}:</span>
                  <span className="font-syne font-semibold text-sm text-foreground truncate">
                    {lang === "en"
                      ? `Job #${app.jobId.toString()}`
                      : `नौकरी #${app.jobId.toString()}`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar size={11} />
                  {t("appliedOn")}: {formatDate(app.appliedAt)}
                </div>
              </div>
              <StatusBadge status={app.status} t={t} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
