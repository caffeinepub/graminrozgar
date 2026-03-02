import { useState } from "react";
import { Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ApplicationStatus, type JobApplication } from "../../backend.d";
import { useAllApplications, useOwnJobs } from "../../hooks/useQueries";
import { type Lang, type TKey, useTranslation } from "../../i18n";
import { CandidateModal } from "./CandidateModal";

interface CandidatesProps {
  lang: Lang;
}

const STATUS_FILTERS = [
  { id: "all", labelKey: "allApplications" },
  { id: ApplicationStatus.shortlisted, labelKey: "shortlistFilter" },
  { id: ApplicationStatus.rejected, labelKey: "rejectedFilter" },
] as const;

type FilterId = (typeof STATUS_FILTERS)[number]["id"];

function StatusBadge({ status, t }: { status: ApplicationStatus; t: (k: TKey) => string }) {
  const config = {
    [ApplicationStatus.applied]: { cls: "status-applied", label: t("statusApplied") },
    [ApplicationStatus.shortlisted]: { cls: "status-shortlisted", label: t("statusShortlisted") },
    [ApplicationStatus.rejected]: { cls: "status-rejected", label: t("statusRejected") },
  };
  const { cls, label } = config[status] ?? config[ApplicationStatus.applied];
  return <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${cls}`}>{label}</span>;
}

export function Candidates({ lang }: CandidatesProps) {
  const t = useTranslation(lang);
  const { data: allApplications, isLoading } = useAllApplications();
  const { data: ownJobs } = useOwnJobs();
  const [filter, setFilter] = useState<FilterId>("all");
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);

  // Only show applicants for own jobs
  const ownJobIds = new Set(ownJobs?.map((j) => j.id.toString()) ?? []);
  const ownApps = allApplications?.filter((a) => ownJobIds.has(a.jobId.toString())) ?? [];

  const filtered = filter === "all"
    ? ownApps
    : ownApps.filter((a) => a.status === filter);

  // Find job title from ownJobs
  function getJobTitle(jobId: bigint): string {
    const job = ownJobs?.find((j) => j.id === jobId);
    return job ? job.title : `Job #${jobId.toString()}`;
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto fade-in">
      <div className="mb-6">
        <h2 className="font-syne font-bold text-2xl text-foreground flex items-center gap-2">
          <Users size={22} className="text-primary" />
          {t("candidates")}
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          {lang === "en"
            ? `${ownApps.length} total applications`
            : `कुल ${ownApps.length} आवेदन`}
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {STATUS_FILTERS.map((f) => (
          <button
            type="button"
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
              filter === f.id
                ? "bg-primary/15 border-primary/40 text-primary font-semibold"
                : "bg-card border-border text-muted-foreground hover:border-primary/30"
            }`}
          >
            {t(f.labelKey as Parameters<typeof t>[0])}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => <Skeleton key={n} className="h-20 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="text-5xl mb-4">👥</span>
          <h3 className="font-syne font-semibold text-lg text-foreground mb-2">
            {t("noCandidates")}
          </h3>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <button
              type="button"
              key={app.id.toString()}
              onClick={() => setSelectedApp(app)}
              className="w-full glass-card rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-primary/30 transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-syne font-bold text-base border border-primary/20 shrink-0">
                  ?
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                    {lang === "en" ? "Candidate" : "उम्मीदवार"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {lang === "en" ? "Applied for:" : "के लिए:"}{" "}
                    <span className="text-foreground/70">{getJobTitle(app.jobId)}</span>
                  </p>
                </div>
              </div>
              <StatusBadge status={app.status} t={t} />
            </button>
          ))}
        </div>
      )}

      {selectedApp && (
        <CandidateModal
          lang={lang}
          application={selectedApp}
          onClose={() => setSelectedApp(null)}
        />
      )}
    </div>
  );
}
