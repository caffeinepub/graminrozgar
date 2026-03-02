import { FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApplicationStatus } from "../../backend.d";
import { useAllApplications, useAllJobs } from "../../hooks/useQueries";
import { type Lang, type TKey, useTranslation } from "../../i18n";

interface AdminApplicationsProps {
  lang: Lang;
}

function StatusBadge({ status, t }: { status: ApplicationStatus; t: (k: TKey) => string }) {
  const config = {
    [ApplicationStatus.applied]: { cls: "status-applied", label: t("statusApplied") },
    [ApplicationStatus.shortlisted]: { cls: "status-shortlisted", label: t("statusShortlisted") },
    [ApplicationStatus.rejected]: { cls: "status-rejected", label: t("statusRejected") },
  };
  const { cls, label } = config[status] ?? config[ApplicationStatus.applied];
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cls}`}>{label}</span>;
}

function formatDate(ns: bigint): string {
  const ms = Number(ns / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AdminApplications({ lang }: AdminApplicationsProps) {
  const t = useTranslation(lang);
  const { data: applications, isLoading } = useAllApplications();
  const { data: allJobs } = useAllJobs();

  function getJobTitle(jobId: bigint): string {
    const job = allJobs?.find((j) => j.id === jobId);
    return job ? job.title : `Job #${jobId.toString()}`;
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto fade-in">
      <div className="mb-6">
        <h2 className="font-syne font-bold text-2xl text-foreground flex items-center gap-2">
          <FileText size={22} className="text-primary" />
          {t("applications")}
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          {isLoading ? t("loading") : `${applications?.length ?? 0} ${lang === "en" ? "total applications" : "कुल आवेदन"}`}
        </p>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-12 rounded-xl" />)}
          </div>
        ) : !applications || applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="text-4xl mb-3">📋</span>
            <p className="text-muted-foreground text-sm">
              {lang === "en" ? "No applications yet" : "अभी तक कोई आवेदन नहीं"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/30 hover:bg-transparent">
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("thJob")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide hidden sm:table-cell">
                    {t("thApplicant")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("thStatus")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide hidden md:table-cell">
                    {t("thDate")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow
                    key={app.id.toString()}
                    className="border-border/20 hover:bg-muted/20 transition-colors"
                  >
                    <TableCell className="font-medium text-sm text-foreground">
                      {getJobTitle(app.jobId)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden sm:table-cell font-mono">
                      {app.applicantId.toString().slice(0, 12)}...
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={app.status} t={t} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden md:table-cell">
                      {formatDate(app.appliedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
