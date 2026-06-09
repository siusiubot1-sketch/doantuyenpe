import { listCategories } from "@/lib/queries/admin";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Danh mục" };

export default async function AdminCategoriesPage() {
  const categories = await listCategories();
  return (
    <CategoriesManager
      initial={categories.map((c) => ({ id: c.id, name: c.name, icon: c.icon, _count: c._count }))}
    />
  );
}
