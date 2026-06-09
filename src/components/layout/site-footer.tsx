import Link from "next/link";
import { UtensilsCrossed, Facebook, Instagram, Youtube } from "lucide-react";

/** Footer trang chủ — nhiều cột, gọn gàng. */
export function SiteFooter() {
  const cols = [
    {
      title: "Về Tuyên Food",
      links: [
        { label: "Giới thiệu", href: "/gioi-thieu" },
        { label: "Tuyển dụng", href: "/tuyen-dung" },
        { label: "Điều khoản", href: "/dieu-khoan" },
        { label: "Bảo mật", href: "/bao-mat" },
      ],
    },
    {
      title: "Dành cho đối tác",
      links: [
        { label: "Đăng ký bán hàng", href: "/dang-ky-nha-hang" },
        { label: "Trở thành tài xế", href: "/tai-xe" },
        { label: "Trung tâm hỗ trợ", href: "/ho-tro" },
      ],
    },
    {
      title: "Khám phá",
      links: [
        { label: "Nhà hàng nổi bật", href: "/nha-hang" },
        { label: "Khuyến mãi", href: "/khuyen-mai" },
        { label: "Danh mục món", href: "/danh-muc" },
      ],
    },
  ];

  return (
    <footer className="mt-20 border-t bg-muted/30">
      <div className="container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-gradient text-white shadow-brand">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight">
              Tuyên <span className="text-brand">Food</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            Đặt đồ ăn ngon, giao tận nơi nhanh chóng. Hàng nghìn món từ những nhà
            hàng tốt nhất quanh bạn.
          </p>
          <div className="mt-5 flex gap-2">
            {[Facebook, Instagram, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="grid h-10 w-10 place-items-center rounded-full bg-background text-muted-foreground shadow-soft transition-colors hover:text-brand"
                aria-label="Mạng xã hội"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        {cols.map((col) => (
          <div key={col.title}>
            <h4 className="mb-4 text-sm font-bold">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-brand"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Tuyên Food. Đặt đồ ăn ngon, giao tận nơi.</p>
          <p>Made with ❤️ tại Việt Nam</p>
        </div>
      </div>
    </footer>
  );
}
