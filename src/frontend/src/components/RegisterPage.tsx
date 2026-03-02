import { useState } from "react";
import { Briefcase, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { GraminUserRole, type UserProfile } from "../backend.d";
import { useRegisterProfile } from "../hooks/useQueries";
import { type Lang, useTranslation } from "../i18n";

interface RegisterPageProps {
  lang: Lang;
}

export function RegisterPage({ lang }: RegisterPageProps) {
  const t = useTranslation(lang);
  const registerProfile = useRegisterProfile();

  const [role, setRole] = useState<GraminUserRole.jobseeker | GraminUserRole.employer>(
    GraminUserRole.jobseeker
  );
  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    companyName: "",
    registrationNo: "",
    bio: "",
    education: "",
    experience: "",
    skills: "",
  });

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.location.trim()) {
      toast.error(lang === "en" ? "Please fill required fields" : "कृपया आवश्यक फ़ील्ड भरें");
      return;
    }

    const skillsArray = form.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const profile: UserProfile = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
      role,
      skills: skillsArray,
      bio: form.bio.trim() || undefined,
      education: form.education.trim() || undefined,
      experience: form.experience.trim() || undefined,
      companyName: role === GraminUserRole.employer ? form.companyName.trim() || undefined : undefined,
      registrationNo: role === GraminUserRole.employer ? form.registrationNo.trim() || undefined : undefined,
    };

    try {
      await registerProfile.mutateAsync(profile);
      toast.success(t("profileSaved"));
    } catch (err) {
      toast.error(t("error"));
      console.error(err);
    }
  }

  const isEmployer = role === GraminUserRole.employer;

  return (
    <div className="min-h-screen flex flex-col bg-background noise-bg relative overflow-hidden">
      <div className="absolute top-[-15%] right-[-10%] w-[60vw] h-[60vw] rounded-full blur-[140px] bg-primary/10 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center gap-3 p-4 md:p-6">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
          <Briefcase size={18} className="text-primary-foreground" />
        </div>
        <h1 className="font-syne font-bold text-base text-foreground tracking-wide">
          GRAMIN<span className="text-primary">ROZGAR</span>
        </h1>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg fade-in">
          <div className="glass-card rounded-3xl p-6 md:p-8">
            <h2 className="font-syne font-bold text-2xl text-foreground mb-1">
              {t("setupProfile")}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">{t("setupDesc")}</p>

            {/* Role selector */}
            <div className="mb-6">
              <p className="text-sm font-medium text-foreground mb-3">{t("iAmA")}</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole(GraminUserRole.jobseeker)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    role === GraminUserRole.jobseeker
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-primary/50"
                  }`}
                >
                  <span className="text-2xl block mb-1">👷</span>
                  <span className="font-syne font-semibold text-sm block">{t("jobseeker")}</span>
                  <span className="text-xs opacity-70">{t("jobseekerDesc")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole(GraminUserRole.employer)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    role === GraminUserRole.employer
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-primary/50"
                  }`}
                >
                  <span className="text-2xl block mb-1">🏢</span>
                  <span className="font-syne font-semibold text-sm block">{t("employer")}</span>
                  <span className="text-xs opacity-70">{t("employerDesc")}</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">{t("name")} *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder={lang === "en" ? "Your full name" : "पूरा नाम"}
                    required
                    className="bg-input/50 border-border"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">{t("phone")} *</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                    required
                    className="bg-input/50 border-border"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">{t("location")} *</Label>
                <Input
                  value={form.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  placeholder={lang === "en" ? "City, District, State" : "शहर, जिला, राज्य"}
                  required
                  className="bg-input/50 border-border"
                />
              </div>

              {isEmployer ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">{t("companyName")}</Label>
                    <Input
                      value={form.companyName}
                      onChange={(e) => handleChange("companyName", e.target.value)}
                      placeholder={lang === "en" ? "Company / Farm name" : "कंपनी का नाम"}
                      className="bg-input/50 border-border"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">{t("registrationNo")}</Label>
                    <Input
                      value={form.registrationNo}
                      onChange={(e) => handleChange("registrationNo", e.target.value)}
                      placeholder="GSTIN..."
                      className="bg-input/50 border-border"
                    />
                  </div>
                </div>
              ) : (
                <>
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
                </>
              )}

              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">{t("bio")}</Label>
                <Textarea
                  value={form.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  placeholder={
                    lang === "en"
                      ? "Tell employers about yourself..."
                      : "अपने बारे में बताएं..."
                  }
                  rows={3}
                  className="bg-input/50 border-border resize-none"
                />
              </div>

              <Button
                type="submit"
                disabled={registerProfile.isPending}
                className="w-full h-11 bg-primary text-primary-foreground font-syne font-semibold rounded-xl emerald-glow hover:opacity-90 transition-all"
              >
                {registerProfile.isPending ? (
                  <><Loader2 size={16} className="mr-2 animate-spin" />{t("saving")}</>
                ) : (
                  t("saveProfile")
                )}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
