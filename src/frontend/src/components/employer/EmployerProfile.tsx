import { useState, useEffect } from "react";
import { Building2, Loader2, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { type UserProfile } from "../../backend.d";
import { useOwnProfile, useUpdateProfile } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";

interface EmployerProfileProps {
  lang: Lang;
}

export function EmployerProfile({ lang }: EmployerProfileProps) {
  const t = useTranslation(lang);
  const { data: profile, isLoading } = useOwnProfile();
  const updateProfile = useUpdateProfile();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    companyName: "",
    registrationNo: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name ?? "",
        phone: profile.phone ?? "",
        location: profile.location ?? "",
        companyName: profile.companyName ?? "",
        registrationNo: profile.registrationNo ?? "",
      });
    }
  }, [profile]);

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    const updated: UserProfile = {
      ...profile,
      name: form.name.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
      companyName: form.companyName.trim() || undefined,
      registrationNo: form.registrationNo.trim() || undefined,
    };
    try {
      await updateProfile.mutateAsync(updated);
      toast.success(t("settingsSaved"));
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
          <Building2 size={22} className="text-primary" />
          {t("settings")}
        </h2>
      </div>

      {/* Company header */}
      <div className="glass-card rounded-2xl p-5 mb-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
          <Building2 size={24} className="text-primary" />
        </div>
        <div>
          <p className="font-syne font-bold text-foreground text-base">
            {profile?.companyName || profile?.name}
          </p>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30 font-medium">
            {lang === "en" ? "Employer" : "नियोक्ता"}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-2xl p-5 space-y-4">
        <h3 className="font-syne font-semibold text-base text-foreground border-b border-border/40 pb-3">
          {t("companyInfo")}
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">{t("name")}</Label>
            <Input
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="bg-input/50 border-border"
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
    </div>
  );
}
