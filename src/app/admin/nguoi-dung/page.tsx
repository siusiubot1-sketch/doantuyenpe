import { requireRole } from "@/lib/session";
import { listUsers } from "@/lib/queries/admin";
import { UsersManager } from "@/components/admin/users-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý người dùng" };

export default async function AdminUsersPage() {
  const admin = await requireRole(["ADMIN"], "/admin/nguoi-dung");
  const users = await listUsers();
  return (
    <UsersManager
      currentUserId={admin.id}
      initial={users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }))}
    />
  );
}
