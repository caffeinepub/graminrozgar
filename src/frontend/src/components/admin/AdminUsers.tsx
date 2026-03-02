import { Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { GraminUserRole } from "../../backend.d";
import { useAllUsers } from "../../hooks/useQueries";
import { type Lang, useTranslation } from "../../i18n";

interface AdminUsersProps {
  lang: Lang;
}

// We need to get principal from the actor's getUserProfile chain
// However, UserProfile doesn't have principal - we use getAllUsers which returns profiles
// We need a workaround: store principal alongside profile  
// The backend returns UserProfile[] but we need principals for setUserRole
// For now we show role display with a note that role change requires principal lookup
// Actually looking at the backend: getAllUsers returns UserProfile[] without principals
// setUserRole needs a Principal - this is a limitation we'll note in the UI
// We can still show the user list and handle role display

const ROLE_LABELS: Record<string, string> = {
  [GraminUserRole.admin]: "Admin",
  [GraminUserRole.employer]: "Employer",
  [GraminUserRole.jobseeker]: "Job Seeker",
};

const ROLE_LABELS_HI: Record<string, string> = {
  [GraminUserRole.admin]: "एडमिन",
  [GraminUserRole.employer]: "नियोक्ता",
  [GraminUserRole.jobseeker]: "नौकरी खोजने वाला",
};

export function AdminUsers({ lang }: AdminUsersProps) {
  const t = useTranslation(lang);
  const { data: users, isLoading } = useAllUsers();

  function handleRoleChange(userName: string, _userPhone: string, newRole: GraminUserRole) {
    // getAllUsers returns UserProfile[] without associated principals
    // setUserRole needs a Principal - this requires backend support to return principal with profile
    toast.info(
      lang === "en"
        ? `Role change for ${userName} to ${newRole} requires principal - backend enhancement needed`
        : `${userName} की भूमिका बदलने के लिए principal आवश्यक है`
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto fade-in">
      <div className="mb-6">
        <h2 className="font-syne font-bold text-2xl text-foreground flex items-center gap-2">
          <Users size={22} className="text-primary" />
          {t("users")}
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          {isLoading ? t("loading") : `${users?.length ?? 0} ${lang === "en" ? "registered users" : "पंजीकृत उपयोगकर्ता"}`}
        </p>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-12 rounded-xl" />)}
          </div>
        ) : !users || users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="text-4xl mb-3">👥</span>
            <p className="text-muted-foreground text-sm">
              {lang === "en" ? "No users registered yet" : "कोई उपयोगकर्ता पंजीकृत नहीं"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/30 hover:bg-transparent">
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("thName")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("thRole")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide hidden sm:table-cell">
                    {t("thLocation")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide hidden md:table-cell">
                    {t("thPhone")}
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                    {t("thActions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow
                    key={`${user.name}-${user.phone}`}
                    className="border-border/20 hover:bg-muted/20 transition-colors"
                  >
                    <TableCell className="font-medium text-sm text-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                          {user.name?.charAt(0)?.toUpperCase() ?? "?"}
                        </div>
                        {user.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          user.role === GraminUserRole.admin
                            ? "bg-purple-500/15 text-purple-400 border border-purple-500/30"
                            : user.role === GraminUserRole.employer
                            ? "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                            : "status-applied"
                        }`}
                      >
                        {lang === "en" ? ROLE_LABELS[user.role] : ROLE_LABELS_HI[user.role]}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                      {user.location}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden md:table-cell">
                      {user.phone}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={user.role}
                        onValueChange={(val) =>
                          handleRoleChange(user.name, user.phone, val as GraminUserRole)
                        }
                      >
                        <SelectTrigger className="h-7 text-xs w-32 bg-input/50 border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={GraminUserRole.jobseeker}>
                            {lang === "en" ? "Job Seeker" : "नौकरी खोजने वाला"}
                          </SelectItem>
                          <SelectItem value={GraminUserRole.employer}>
                            {lang === "en" ? "Employer" : "नियोक्ता"}
                          </SelectItem>
                          <SelectItem value={GraminUserRole.admin}>
                            {lang === "en" ? "Admin" : "एडमिन"}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}


