import { useState } from "react";
import { Plus, Edit2, XCircle, MapPin, Banknote, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { JobStatus, type JobPosting } from "../../backend.d";
import { useOwnJobs, useCloseJob } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";
import { PostJobModal } from "./PostJobModal";

interface MyJobsProps {
  lang: Lang;
}

export function MyJobs({ lang }: MyJobsProps) {
  const t = useTranslation(lang);
  const { data: jobs, isLoading } = useOwnJobs();
  const closeJob = useCloseJob();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [closingId, setClosingId] = useState<bigint | null>(null);

  function openPostModal() {
    setEditingJob(null);
    setModalOpen(true);
  }

  function openEditModal(job: JobPosting) {
    setEditingJob(job);
    setModalOpen(true);
  }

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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-syne font-bold text-2xl text-foreground">{t("myJobs")}</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {lang === "en" ? "Manage your job postings" : "अपनी नौकरी पोस्टिंग प्रबंधित करें"}
          </p>
        </div>
        <Button
          onClick={openPostModal}
          className="bg-primary text-primary-foreground font-semibold text-xs rounded-xl hover:opacity-90 emerald-glow-sm h-9 px-4"
        >
          <Plus size={14} className="mr-1.5" />
          {t("postNewJob")}
        </Button>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3].map((n) => <Skeleton key={n} className="h-48 rounded-2xl" />)}
        </div>
      ) : !jobs || jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="text-5xl mb-4">💼</span>
          <h3 className="font-syne font-semibold text-lg text-foreground mb-2">{t("noJobs")}</h3>
          <p className="text-muted-foreground text-sm mb-4">{t("noJobsDesc")}</p>
          <Button
            onClick={openPostModal}
            className="bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90"
          >
            <Plus size={15} className="mr-1.5" />
            {t("postNewJob")}
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div
              key={job.id.toString()}
              className="glass-card rounded-2xl p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h3 className="font-syne font-bold text-base text-foreground">{job.title}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{job.category}</p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    job.status === JobStatus.active ? "status-active" : "status-closed"
                  }`}
                >
                  {job.status === JobStatus.active ? t("statusActive") : t("statusClosed")}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin size={11} /> {job.location}
                </span>
                <span className="flex items-center gap-1 text-primary font-semibold">
                  <Banknote size={11} /> ₹{job.salary.toString()}
                </span>
              </div>

              {job.description && (
                <p className="text-xs text-muted-foreground line-clamp-2">{job.description}</p>
              )}

              <div className="flex gap-2 mt-auto">
                {job.status === JobStatus.active && (
                  <>
                    <Button
                      onClick={() => openEditModal(job)}
                      variant="outline"
                      className="flex-1 h-8 text-xs border-border hover:border-primary/50"
                    >
                      <Edit2 size={12} className="mr-1.5" />
                      {t("edit")}
                    </Button>
                    <Button
                      onClick={() => handleClose(job.id)}
                      disabled={closingId === job.id}
                      variant="outline"
                      className="flex-1 h-8 text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
                    >
                      {closingId === job.id ? (
                        <Loader2 size={12} className="mr-1.5 animate-spin" />
                      ) : (
                        <XCircle size={12} className="mr-1.5" />
                      )}
                      {t("closeJob")}
                    </Button>
                  </>
                )}
                {job.status === JobStatus.closed && (
                  <div className="flex-1 text-center">
                    <span className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                      <Users size={12} />
                      {lang === "en" ? "Job is closed" : "नौकरी बंद है"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <PostJobModal
          lang={lang}
          editingJob={editingJob}
          onClose={() => { setModalOpen(false); setEditingJob(null); }}
        />
      )}
    </div>
  );
}
