import { listGlobalPromotions } from "@/lib/queries/admin";
import { PromotionsManager } from "@/components/restaurant/promotions-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Khuyến mãi toàn sàn" };

export default async function AdminPromotionsPage() {
  const promos = await listGlobalPromotions();
  return (
    <PromotionsManager
      basePath="/api/admin/promotions"
      title="Khuyến mãi toàn sàn"
      subtitle="Mã giảm giá áp dụng cho tất cả nhà hàng"
      initial={promos.map((p) => ({
        id: p.id, code: p.code, title: p.title, type: p.type,
        value: p.value, maxDiscount: p.maxDiscount, minOrder: p.minOrder,
        usedCount: p.usedCount, usageLimit: p.usageLimit, isActive: p.isActive,
      }))}
    />
  );
}
