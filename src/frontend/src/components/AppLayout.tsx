import { useState } from "react";
import {
  Briefcase,
  Globe,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { type Lang, useTranslation } from "../i18n";
import { type GraminUserRole } from "../backend.d";

type NavItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
};

interface AppLayoutProps {
  children: React.ReactNode;
  lang: Lang;
  onToggleLang: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  onLogout: () => void;
  userRole: GraminUserRole;
  userInitial: string;
  navItems: NavItem[];
  activeView: string;
  onNavigate: (view: string) => void;
}

export function AppLayout({
  children,
  lang,
  onToggleLang,
  isDark,
  onToggleDark,
  onLogout,
  userInitial,
  navItems,
  activeView,
  onNavigate,
}: AppLayoutProps) {
  const t = useTranslation(lang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background noise-bg relative overflow-hidden">
      {/* Ambient blobs */}
      <div className="absolute top-[-15%] right-[-10%] w-[55vw] h-[55vw] rounded-full blur-[150px] bg-primary/8 pointer-events-none" />
      <div className="absolute bottom-[-25%] left-[-5%] w-[45vw] h-[45vw] rounded-full blur-[130px] bg-primary/5 pointer-events-none" />

      {/* Header */}
      <header className="relative z-40 flex items-center h-16 px-4 md:px-6 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <button
          type="button"
          onClick={() => onNavigate(navItems[0]?.id ?? "home")}
          className="flex items-center gap-2.5 mr-6"
        >
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Briefcase size={16} className="text-primary-foreground" />
          </div>
          <span className="font-syne font-bold text-sm tracking-wide text-foreground hidden sm:block">
            GRAMIN<span className="text-primary">ROZGAR</span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeView === item.id
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 ml-auto">
          {/* Lang toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
          >
            <Globe size={14} />
            {lang === "en" ? "हिन्दी" : "EN"}
          </button>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleDark}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* User avatar */}
          <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-syne font-bold text-sm">
            {userInitial}
          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={onLogout}
            className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors px-2 py-1"
          >
            <LogOut size={14} />
            {t("logout")}
          </button>

          {/* Mobile menu */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-30 bg-background/95 backdrop-blur-lg md:hidden flex flex-col p-4 gap-1">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeView === item.id
                  ? "bg-primary/15 text-primary"
                  : "text-foreground hover:bg-muted/50"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
          <div className="border-t border-border/30 mt-2 pt-2 flex flex-col gap-1">
            <button
              type="button"
              onClick={() => { onToggleLang(); setMobileMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground"
            >
              <Globe size={18} />
              {lang === "en" ? "हिन्दी" : "English"}
            </button>
            <button
              type="button"
              onClick={() => { onLogout(); setMobileMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive"
            >
              <LogOut size={18} />
              {t("logout")}
            </button>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="relative z-10 flex-1 overflow-y-auto custom-scroll">
        {children}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-3 text-center text-xs text-muted-foreground border-t border-border/30">
        © 2026.{" "}
        <a href="https://caffeine.ai" target="_blank" rel="noreferrer" className="text-primary hover:underline">
          {t("footer")}
        </a>
      </footer>
    </div>
  );
}
