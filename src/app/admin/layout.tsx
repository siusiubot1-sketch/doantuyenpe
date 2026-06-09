import { requireRole } from "@/lib/session";
import { AdminNav } from "@/components/admin/admin-nav";
import { ThemeToggle } from "@/components/theme-toggle";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["ADMIN"], "/admin");

  return (
    <div className="flex min-h-screen bg-muted/20">
      <AdminNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden h-16 items-center justify-between border-b bg-card px-6 lg:flex">
          <p className="text-sm text-muted-foreground">Bảng điều khiển quản trị</p>
          <ThemeToggle />
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
