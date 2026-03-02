import { useState } from "react";
import { Search, MapPin, Banknote, Loader2, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { JobCategory } from "../../backend.d";
import { useBrowseActiveJobs, useApplyToJob, useOwnApplications } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";

interface BrowseJobsProps {
  lang: Lang;
}

const CATEGORIES: { id: JobCategory | null; labelKey: string; icon: string }[] = [
  { id: null, labelKey: "allCategories", icon: "🔍" },
  { id: JobCategory.driver, labelKey: "catDriver", icon: "🚜" },
  { id: JobCategory.agriculture, labelKey: "catAgriculture", icon: "🌾" },
  { id: JobCategory.construction, labelKey: "catConstruction", icon: "🏗️" },
  { id: JobCategory.electrician, labelKey: "catElectrician", icon: "⚡" },
  { id: JobCategory.security, labelKey: "catSecurity", icon: "🛡️" },
  { id: JobCategory.other, labelKey: "catOther", icon: "💼" },
];

export function BrowseJobs({ lang }: BrowseJobsProps) {
  const t = useTranslation(lang);
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | null>(null);
  const [search, setSearch] = useState("");
  const [applyingId, setApplyingId] = useState<bigint | null>(null);

  const { data: jobs, isLoading } = useBrowseActiveJobs(selectedCategory);
  const { data: ownApplications } = useOwnApplications();
  const applyToJob = useApplyToJob();

  const appliedJobIds = new Set(ownApplications?.map((a) => a.jobId.toString()) ?? []);

  const filteredJobs = jobs?.filter((job) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      job.title.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q) ||
      job.description.toLowerCase().includes(q)
    );
  }) ?? [];

  async function handleApply(jobId: bigint) {
    setApplyingId(jobId);
    try {
      await applyToJob.mutateAsync(jobId);
      toast.success(t("appliedSuccess"));
    } catch (err) {
      toast.error(t("error"));
      console.error(err);
    } finally {
      setApplyingId(null);
    }
  }

  function getCategoryLabel(cat: JobCategory): string {
    const found = CATEGORIES.find((c) => c.id === cat);
    return found ? `${found.icon} ${t(found.labelKey as Parameters<typeof t>[0])}` : cat;
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto fade-in">
      {/* Title */}
      <div className="mb-6">
        <h2 className="font-syne font-bold text-2xl text-foreground">
          {t("browseJobs")}
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          {lang === "en" ? "Find opportunities near you" : "अपने पास के अवसर खोजें"}
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchJobs")}
          className="pl-9 bg-card border-border"
        />
      </div>

      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat.labelKey}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
              selectedCategory === cat.id
                ? "bg-primary/15 border-primary/40 text-primary font-semibold"
                : "bg-card border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
            }`}
          >
            <span>{cat.icon}</span>
            {t(cat.labelKey as Parameters<typeof t>[0])}
          </button>
        ))}
      </div>

      {/* Jobs grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="text-5xl mb-4">🌾</span>
          <h3 className="font-syne font-semibold text-lg text-foreground mb-2">
            {search ? t("noJobsMatch") : t("noActiveJobs")}
          </h3>
          <p className="text-muted-foreground text-sm">
            {lang === "en" ? "Try a different category or search" : "अलग श्रेणी या खोज आज़माएं"}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredJobs.map((job) => {
            const isApplied = appliedJobIds.has(job.id.toString());
            const isApplying = applyingId === job.id;
            return (
              <div
                key={job.id.toString()}
                className="glass-card rounded-2xl p-5 flex flex-col gap-3 hover:border-primary/30 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className="font-syne font-bold text-base text-foreground">
                      {job.title}
                    </h3>
                    <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary mt-1">
                      {getCategoryLabel(job.category)}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1 text-primary font-semibold text-sm">
                      <Banknote size={14} />
                      ₹{job.salary.toString()}
                    </div>
                    <span className="text-[10px] text-muted-foreground">/month</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin size={12} />
                  <span>{job.location}</span>
                  {job.landmark && (
                    <span className="opacity-60">• {job.landmark}</span>
                  )}
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {job.description}
                </p>

                <Button
                  onClick={() => handleApply(job.id)}
                  disabled={isApplied || isApplying}
                  className={`mt-auto h-9 text-xs font-semibold rounded-xl transition-all ${
                    isApplied
                      ? "bg-muted text-muted-foreground cursor-default"
                      : "bg-primary text-primary-foreground hover:opacity-90 emerald-glow-sm"
                  }`}
                >
                  {isApplying ? (
                    <><Loader2 size={14} className="mr-1.5 animate-spin" />{t("applying")}</>
                  ) : isApplied ? (
                    <><CheckCircle size={14} className="mr-1.5" />{t("applied")}</>
                  ) : (
                    t("apply")
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
