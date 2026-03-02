import { useState } from "react";
import { X, Phone, MapPin, Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ApplicationStatus, type JobApplication } from "../../backend.d";
import { useGetUserProfile, useUpdateApplicationStatus } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";
import type { Principal } from "@icp-sdk/core/principal";

interface CandidateModalProps {
  lang: Lang;
  application: JobApplication;
  onClose: () => void;
}

export function CandidateModal({ lang, application, onClose }: CandidateModalProps) {
  const t = useTranslation(lang);
  const { data: profile, isLoading } = useGetUserProfile(application.applicantId as Principal);
  const updateStatus = useUpdateApplicationStatus();
  const [updatingStatus, setUpdatingStatus] = useState<ApplicationStatus | null>(null);

  async function handleStatus(status: ApplicationStatus) {
    setUpdatingStatus(status);
    try {
      await updateStatus.mutateAsync({ applicationId: application.id, status });
      toast.success(t("statusUpdated"));
      onClose();
    } catch (err) {
      toast.error(t("error"));
      console.error(err);
    } finally {
      setUpdatingStatus(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg glass-card rounded-3xl max-h-[90vh] overflow-y-auto custom-scroll shadow-2xl">
        {/* Close button */}
        <div className="sticky top-0 flex justify-end p-4 bg-transparent">
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 pb-6">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-20 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </div>
          ) : !profile ? (
            <div className="text-center py-8 text-muted-foreground">
              {lang === "en" ? "Profile not available" : "प्रोफाइल उपलब्ध नहीं"}
            </div>
          ) : (
            <>
              {/* Profile header */}
              <div className="flex items-start gap-4 mb-6 pb-6 border-b border-border/30">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary font-syne font-bold text-2xl border-2 border-primary/30 shrink-0">
                  {profile.name?.charAt(0)?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1">
                  <h3 className="font-syne font-bold text-xl text-foreground">{profile.name}</h3>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin size={11} /> {profile.location}
                    </span>
                    {profile.phone && (
                      <span className="text-xs text-muted-foreground">• {profile.phone}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2 mb-6">
                {[
                  { label: t("experience"), val: profile.experience ?? t("fresher") },
                  { label: t("education"), val: profile.education ?? "—" },
                  { label: t("status"), val: application.status },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-muted/30 rounded-xl p-2.5 text-center border border-border/30"
                  >
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">
                      {stat.label}
                    </p>
                    <p className="text-xs font-semibold text-foreground truncate">{stat.val}</p>
                  </div>
                ))}
              </div>

              {/* Skills */}
              {profile.skills && profile.skills.length > 0 && (
                <div className="mb-5">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-2">
                    {t("skills")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Bio */}
              {profile.bio && (
                <div className="mb-6">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-2">
                    {t("bio")}
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed bg-muted/20 rounded-xl p-3 border border-border/20">
                    {profile.bio}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                {profile.phone && (
                  <a
                    href={`tel:${profile.phone.replace(/\s/g, "")}`}
                    className="flex-1 flex items-center justify-center gap-2 h-10 bg-primary text-primary-foreground font-semibold text-sm rounded-xl hover:opacity-90 transition-all emerald-glow-sm"
                  >
                    <Phone size={16} />
                    {t("callCandidate")}
                  </a>
                )}
                <div className="flex gap-2 flex-1">
                  <Button
                    onClick={() => handleStatus(ApplicationStatus.shortlisted)}
                    disabled={
                      application.status === ApplicationStatus.shortlisted ||
                      !!updatingStatus
                    }
                    className="flex-1 h-10 text-xs font-semibold border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl"
                  >
                    {updatingStatus === ApplicationStatus.shortlisted ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <><CheckCircle size={14} className="mr-1" />{t("shortlistBtn")}</>
                    )}
                  </Button>
                  <Button
                    onClick={() => handleStatus(ApplicationStatus.rejected)}
                    disabled={
                      application.status === ApplicationStatus.rejected ||
                      !!updatingStatus
                    }
                    variant="outline"
                    className="flex-1 h-10 text-xs font-semibold border-destructive/30 text-destructive hover:bg-destructive/10 rounded-xl"
                  >
                    {updatingStatus === ApplicationStatus.rejected ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <><XCircle size={14} className="mr-1" />{t("rejectBtn")}</>
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
