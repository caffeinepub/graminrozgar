import { Briefcase, XCircle, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { JobStatus } from "../../backend.d";
import { useAllJobs, useCloseJob } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";
import { useState } from "react";

interface AdminJobsProps {
  lang: Lang;
}

export function AdminJobs({ lang }: AdminJobsProps) {
  const t = useTranslation(lang);
  const { data: jobs, isLoading } = useAllJobs();
  const closeJob = useCloseJob();
  const [closingId, setClosingId] = useState<bigint | null>(null);

  async function handleClose(jobId: bigint) {
    setClosingId(jobId);
    try {
      await closeJob.mutateAsync(jobId);
      toast.success(t("jobClosed"));
    } catch (err) {
      toast.error(t("error"));
      console.error(err);
    } finally {
      setClosingId(null);
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto fade-in">
      <div className="mb-6">
        <h2 className="font-syne font-bold text-2xl text-foreground flex items-center gap-2">
          <Briefcase size={22} className="text-primary" />
          {t("jobs")}
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          {isLoading ? t("loading") : `${jobs?.length ?? 0} ${lang === "en" ? "total jobs" : "कुल नौकरियां"}`}
        </p>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((n) => <Skeleton key={n} className="h-12 rounded-xl" />)}
          </div>
        ) : !jobs || jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="text-4xl mb-3">💼</span>
            <p className="text-muted-foreground text-sm">
              {lang === "en" ? "No jobs posted yet" : "कोई नौकरी पोस्ट नहीं हुई"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/30 hover:bg-transparent">
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("thTitle")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide hidden sm:table-cell">
                    {t("thLocation")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("salary_label")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("thStatus")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("thActions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map((job) => (
                  <TableRow
                    key={job.id.toString()}
                    className="border-border/20 hover:bg-muted/20 transition-colors"
                  >
                    <TableCell className="font-medium text-sm text-foreground">
                      {job.title}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                      {job.location}
                    </TableCell>
                    <TableCell className="text-xs text-primary font-semibold">
                      ₹{job.salary.toString()}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          job.status === JobStatus.active ? "status-active" : "status-closed"
                        }`}
                      >
                        {job.status === JobStatus.active ? t("statusActive") : t("statusClosed")}
                      </span>
                    </TableCell>
                    <TableCell>
                      {job.status === JobStatus.active && (
                        <button
                          type="button"
                          onClick={() => handleClose(job.id)}
                          disabled={closingId === job.id}
                          className="flex items-center gap-1.5 text-xs text-destructive hover:bg-destructive/10 px-2 py-1 rounded-lg transition-colors border border-destructive/20"
                        >
                          {closingId === job.id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <XCircle size={12} />
                          )}
                          {t("closeJob")}
                        </button>
                      )}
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
