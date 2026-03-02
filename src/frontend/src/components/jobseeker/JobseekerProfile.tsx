import { useState, useEffect } from "react";
import { User, Loader2, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { type UserProfile } from "../../backend.d";
import { useOwnProfile, useUpdateProfile } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";

interface JobseekerProfileProps {
  lang: Lang;
}

export function JobseekerProfile({ lang }: JobseekerProfileProps) {
  const t = useTranslation(lang);
  const { data: profile, isLoading } = useOwnProfile();
  const updateProfile = useUpdateProfile();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    bio: "",
    education: "",
    experience: "",
    skills: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name ?? "",
        phone: profile.phone ?? "",
        location: profile.location ?? "",
        bio: profile.bio ?? "",
        education: profile.education ?? "",
        experience: profile.experience ?? "",
        skills: profile.skills?.join(", ") ?? "",
      });
    }
  }, [profile]);

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    const skillsArray = form.skills.split(",").map((s) => s.trim()).filter(Boolean);
    const updated: UserProfile = {
      ...profile,
      name: form.name.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
      bio: form.bio.trim() || undefined,
      education: form.education.trim() || undefined,
      experience: form.experience.trim() || undefined,
      skills: skillsArray,
    };
    try {
      await updateProfile.mutateAsync(updated);
      toast.success(t("profileSaved"));
    } catch (err) {
      toast.error(t("error"));
      console.error(err);
    }
  }

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <Skeleton className="h-8 w-48 mb-6 rounded-xl" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-12 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto fade-in">
      <div className="mb-6">
        <h2 className="font-syne font-bold text-2xl text-foreground flex items-center gap-2">
          <User size={22} className="text-primary" />
          {t("myProfile")}
        </h2>
      </div>

      {/* Profile header */}
      <div className="glass-card rounded-2xl p-5 mb-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary font-syne font-bold text-xl border border-primary/30">
          {profile?.name?.charAt(0)?.toUpperCase() ?? "?"}
        </div>
        <div>
          <p className="font-syne font-bold text-foreground text-base">{profile?.name}</p>
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 font-medium">
            {lang === "en" ? "Job Seeker" : "नौकरी खोजने वाला"}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-2xl p-5 space-y-4">
        <h3 className="font-syne font-semibold text-base text-foreground border-b border-border/40 pb-3">
          {t("personalInfo")}
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{t("name")}</Label>
            <Input
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="bg-input/50 border-border"
              required
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{t("phone")}</Label>
            <Input
              value={form.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              className="bg-input/50 border-border"
            />
          </div>
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">{t("location")}</Label>
          <Input
            value={form.location}
            onChange={(e) => handleChange("location", e.target.value)}
            className="bg-input/50 border-border"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{t("education")}</Label>
            <Input
              value={form.education}
              onChange={(e) => handleChange("education", e.target.value)}
              placeholder={lang === "en" ? "10th Pass, ITI..." : "10वीं, ITI..."}
              className="bg-input/50 border-border"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{t("experience")}</Label>
            <Input
              value={form.experience}
              onChange={(e) => handleChange("experience", e.target.value)}
              placeholder={lang === "en" ? "2 Years / Fresher" : "2 साल / फ्रेशर"}
              className="bg-input/50 border-border"
            />
          </div>
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">{t("skills")}</Label>
          <Input
            value={form.skills}
            onChange={(e) => handleChange("skills", e.target.value)}
            placeholder={lang === "en" ? "Driving, Welding, Plumbing" : "ड्राइविंग, वेल्डिंग"}
            className="bg-input/50 border-border"
          />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">{t("bio")}</Label>
          <Textarea
            value={form.bio}
            onChange={(e) => handleChange("bio", e.target.value)}
            rows={3}
            className="bg-input/50 border-border resize-none"
          />
        </div>

        <Button
          type="submit"
          disabled={updateProfile.isPending}
          className="w-full h-10 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-all"
        >
          {updateProfile.isPending ? (
            <><Loader2 size={15} className="mr-2 animate-spin" />{t("saving")}</>
          ) : (
            <><Save size={15} className="mr-2" />{t("save")}</>
          )}
        </Button>
      </form>

      {/* Skills display */}
      {profile?.skills && profile.skills.length > 0 && (
        <div className="glass-card rounded-2xl p-5 mt-4">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
            {t("skills")}
          </p>
          <div className="flex flex-wrap gap-2">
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
    </div>
  );
}

