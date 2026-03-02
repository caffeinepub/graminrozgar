import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { JobCategory, type JobPosting } from "../../backend.d";
import { useCreateJob, useEditJob } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";

interface PostJobModalProps {
  lang: Lang;
  editingJob: JobPosting | null;
  onClose: () => void;
}

const CATEGORY_OPTIONS = [
  { value: JobCategory.driver, labelKey: "catDriver" },
  { value: JobCategory.agriculture, labelKey: "catAgriculture" },
  { value: JobCategory.construction, labelKey: "catConstruction" },
  { value: JobCategory.electrician, labelKey: "catElectrician" },
  { value: JobCategory.security, labelKey: "catSecurity" },
  { value: JobCategory.other, labelKey: "catOther" },
] as const;

export function PostJobModal({ lang, editingJob, onClose }: PostJobModalProps) {
  const t = useTranslation(lang);
  const createJob = useCreateJob();
  const editJob = useEditJob();

  const [form, setForm] = useState({
    title: "",
    category: JobCategory.driver,
    salary: "",
    location: "",
    landmark: "",
    description: "",
  });

  useEffect(() => {
    if (editingJob) {
      setForm({
        title: editingJob.title,
        category: editingJob.category,
        salary: editingJob.salary.toString(),
        location: editingJob.location,
        landmark: editingJob.landmark,
        description: editingJob.description,
      });
    }
  }, [editingJob]);

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.salary.trim() || !form.location.trim()) {
      toast.error(lang === "en" ? "Please fill required fields" : "कृपया आवश्यक फ़ील्ड भरें");
      return;
    }

    const salaryBigint = BigInt(Math.round(Number(form.salary)));

    try {
      if (editingJob) {
        const updatedJob: JobPosting = {
          ...editingJob,
          title: form.title.trim(),
          category: form.category,
          salary: salaryBigint,
          location: form.location.trim(),
          landmark: form.landmark.trim(),
          description: form.description.trim(),
        };
        await editJob.mutateAsync({ jobId: editingJob.id, updatedJob });
        toast.success(t("jobUpdated"));
      } else {
        await createJob.mutateAsync({
          title: form.title.trim(),
          category: form.category,
          salary: salaryBigint,
          location: form.location.trim(),
          landmark: form.landmark.trim(),
          description: form.description.trim(),
        });
        toast.success(t("jobPosted"));
      }
      onClose();
    } catch (err) {
      toast.error(t("error"));
      console.error(err);
    }
  }

  const isPending = createJob.isPending || editJob.isPending;
  const isEditing = !!editingJob;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg glass-card rounded-3xl p-6 max-h-[90vh] overflow-y-auto custom-scroll shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-syne font-bold text-xl text-foreground">
            {isEditing ? t("editJob") : t("postNewJob")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {!isEditing && (
          <p className="text-xs text-muted-foreground mb-4 flex items-center gap-1.5">
            <span className="text-primary">ℹ️</span> {t("freePosting")}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{t("jobTitle")} *</Label>
            <Input
              value={form.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder={lang === "en" ? "e.g. Tractor Driver" : "उदा. ट्रैक्टर ड्राइवर"}
              required
              className="bg-input/50 border-border"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">{t("category")}</Label>
              <Select
                value={form.category}
                onValueChange={(val) => handleChange("category", val)}
              >
                <SelectTrigger className="bg-input/50 border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {t(opt.labelKey as Parameters<typeof t>[0])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">{t("salary")} *</Label>
              <Input
                type="number"
                value={form.salary}
                onChange={(e) => handleChange("salary", e.target.value)}
                placeholder="15000"
                required
                min="0"
                className="bg-input/50 border-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">{t("location")} *</Label>
              <Input
                value={form.location}
                onChange={(e) => handleChange("location", e.target.value)}
                placeholder={lang === "en" ? "City, District" : "शहर, जिला"}
                required
                className="bg-input/50 border-border"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">{t("landmark")}</Label>
              <Input
                value={form.landmark}
                onChange={(e) => handleChange("landmark", e.target.value)}
                placeholder={lang === "en" ? "Near..." : "पास में..."}
                className="bg-input/50 border-border"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{t("description")}</Label>
            <Textarea
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={3}
              placeholder={
                lang === "en"
                  ? "Describe the job duties and requirements..."
                  : "काम का विवरण लिखें..."
              }
              className="bg-input/50 border-border resize-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-border"
            >
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 emerald-glow-sm"
            >
              {isPending ? (
                <><Loader2 size={15} className="mr-2 animate-spin" />{t("posting")}</>
              ) : isEditing ? (
                t("updateJob")
              ) : (
                t("publishJob")
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}


