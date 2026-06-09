import { requireUser } from "@/lib/session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const metadata = { title: "Hồ sơ của tôi" };

const ROLE_LABEL: Record<string, string> = {
  CUSTOMER: "Khách hàng",
  RESTAURANT: "Chủ nhà hàng",
  ADMIN: "Quản trị viên",
  RIDER: "Tài xế",
};

export default async function AccountPage() {
  const user = await requireUser("/tai-khoan");
  const initials = user.name?.split(" ").map((w) => w[0]).slice(-2).join("").toUpperCase() ?? "U";

  return (
    <div className="container max-w-3xl py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Hồ sơ của tôi</h1>
      <p className="mt-1 text-muted-foreground">Quản lý thông tin tài khoản của bạn.</p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Thông tin cá nhân</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-brand/20">
            {user.image && <AvatarImage src={user.image} alt={user.name ?? ""} />}
            <AvatarFallback className="text-lg">{initials}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-lg font-bold">{user.name ?? "Người dùng"}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <Badge variant="secondary">{ROLE_LABEL[user.role] ?? user.role}</Badge>
          </div>
        </CardContent>
      </Card>

      <p className="mt-6 text-sm text-muted-foreground">
        Quản lý địa chỉ, đơn hàng, yêu thích và thông báo sẽ hoàn thiện ở các Phase tiếp theo.
      </p>
    </div>
  );
}
