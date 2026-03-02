import { Briefcase, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { type Lang, useTranslation } from "../i18n";

interface LoginPageProps {
  lang: Lang;
  onToggleLang: () => void;
}

export function LoginPage({ lang, onToggleLang }: LoginPageProps) {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();
  const t = useTranslation(lang);

  const features = [
    { id: "agri", icon: "🌾", en: "Farm & Agriculture Jobs", hi: "कृषि और खेती की नौकरियां" },
    { id: "driver", icon: "🚜", en: "Driver & Transport", hi: "ड्राइवर और परिवहन" },
    { id: "elec", icon: "⚡", en: "Electrician & Skilled", hi: "इलेक्ट्रीशियन और कुशल काम" },
    { id: "const", icon: "🏗️", en: "Construction & Labor", hi: "निर्माण और मजदूरी" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background noise-bg relative overflow-hidden">
      {/* Ambient blobs */}
      <div className="absolute top-[-15%] right-[-10%] w-[60vw] h-[60vw] rounded-full blur-[140px] bg-primary/10 pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full blur-[120px] bg-primary/5 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-4 md:p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center emerald-glow-sm">
            <Briefcase size={20} className="text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-syne font-bold text-base text-foreground tracking-wide">
              GRAMIN<span className="text-primary">ROZGAR</span>
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleLang}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm font-medium"
        >
          <Globe size={16} />
          {lang === "en" ? "हिन्दी" : "English"}
        </button>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Branding */}
          <div className="text-center md:text-left fade-in">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
              🌱 {lang === "en" ? "Rural Empowerment Platform" : "ग्रामीण सशक्तीकरण मंच"}
            </div>
            <h2 className="font-syne font-bold text-4xl md:text-5xl text-foreground leading-tight mb-4">
              {lang === "en" ? (
                <>Find Your <span className="text-primary">Next Job</span></>
              ) : (
                <>अपना <span className="text-primary">काम खोजें</span></>
              )}
            </h2>
            <p className="text-muted-foreground text-base mb-8 leading-relaxed">
              {t("loginDesc")}
            </p>

            <div className="grid grid-cols-2 gap-3">
              {features.map((f) => (
                <div
                  key={f.id}
                  className="glass-card rounded-xl p-3 flex items-center gap-3"
                >
                  <span className="text-2xl">{f.icon}</span>
                  <span className="text-xs font-medium text-foreground/80">
                    {lang === "en" ? f.en : f.hi}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Login card */}
          <div className="fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="glass-card rounded-3xl p-8 md:p-10">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center">
                  <Briefcase size={32} className="text-primary" />
                </div>
              </div>

              <h3 className="font-syne font-bold text-2xl text-center text-foreground mb-2">
                {lang === "en" ? "Welcome" : "स्वागत है"}
              </h3>
              <p className="text-center text-muted-foreground text-sm mb-8">
                {lang === "en"
                  ? "Sign in securely with Internet Identity"
                  : "Internet Identity से सुरक्षित साइन इन करें"}
              </p>

              <Button
                onClick={login}
                disabled={isLoggingIn || isInitializing}
                className="w-full h-12 bg-primary text-primary-foreground font-syne font-semibold text-base rounded-xl emerald-glow transition-all hover:opacity-90"
              >
                {isLoggingIn || isInitializing ? (
                  <><Loader2 size={18} className="mr-2 animate-spin" />{t("connecting")}</>
                ) : (
                  t("connectII")
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground mt-4">
                {lang === "en"
                  ? "Secure • Decentralized • Free"
                  : "सुरक्षित • विकेंद्रीकृत • मुफ्त"}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-xs text-muted-foreground">
        © 2026.{" "}
        <a
          href="https://caffeine.ai"
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline"
        >
          {t("footer")}
        </a>
      </footer>
    </div>
  );
}
