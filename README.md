# 🍜 Tuyên Food — Website bán đồ ăn có giao hàng

Nền tảng đặt đồ ăn trực tuyến (food delivery / cloud kitchen) với giao diện hiện đại
chuẩn xu hướng 2026, tiếng Việt, giá VND. Khách đặt món từ nhiều nhà hàng, thanh toán
online, theo dõi đơn realtime; có dashboard cho nhà hàng và admin.

> **Trạng thái:** 🎉 **Hoàn tất cả 6 phase** — đầy đủ luồng khách hàng (trang chủ,
> tìm/lọc nhà hàng, đặt món, giỏ hàng, checkout + thanh toán, theo dõi đơn realtime,
> đánh giá, yêu thích, thông báo), **dashboard nhà hàng** (menu, đơn realtime, thống kê)
> và **dashboard admin** (duyệt nhà hàng, người dùng, danh mục, khuyến mãi toàn sàn).

---

## 🛠️ Tech stack

| Mảng | Công nghệ |
|------|-----------|
| Frontend | Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn/ui |
| Animation | Framer Motion · `tailwindcss-animate` |
| Icon / Font | lucide-react · Be Vietnam Pro + Inter (next/font) |
| State / Data | TanStack Query · Zustand (giỏ hàng — Phase 3) |
| Backend | Next.js API Routes · Prisma ORM |
| Database | PostgreSQL (Supabase / Neon) |
| Auth | Auth.js (NextAuth v5) — Email + Google, role-based |
| Thanh toán | Stripe (mặc định) + adapter MoMo/VNPay/ZaloPay qua env (Phase 3) |
| Realtime | Supabase Realtime (Phase 4) |
| Bản đồ | Mapbox / Google Maps (Phase 3) |
| Toast | Sonner |
| Test | Vitest |

### Ghi chú lựa chọn thay thế
- **Auth.js v5 (NextAuth)**: bản dành cho App Router; dùng JWT session để hỗ trợ
  Credentials provider, role gắn vào token.
- **Tailwind v3.4**: chọn v3 (thay vì v4) để tương thích tối đa với hệ sinh thái shadcn/ui.
- **Sonner** thay cho toast cũ của shadcn — mượt và hiện đại hơn cho 2026.

---

## 🎨 Design system

- **Màu thương hiệu:** Coral/Cam ấm (`--brand`) gợi cảm giác thèm ăn + accent **xanh lá
  tươi** (`--mint`). Toàn bộ token là biến CSS HSL trong [`globals.css`](src/app/globals.css)
  → **Dark mode** chỉ cần đổi biến.
- **Xu hướng 2026:** glassmorphism (header/cart), bo góc lớn (`rounded-2xl/3xl`), shadow
  mềm nhiều lớp, micro-interactions (Framer Motion), skeleton shimmer, bottom-sheet,
  mesh gradient ở hero.
- **Component UI:** Button, Card, Input, Label, Badge, Avatar, Separator, Skeleton,
  Tabs, Sheet (drawer/bottom-sheet), Dropdown Menu — trong [`src/components/ui`](src/components/ui).
- **Mobile-first**, responsive, a11y, animation 60fps.

---

## 🚀 Cài đặt & chạy

### 1. Yêu cầu
- Node.js ≥ 18 (khuyến nghị 20+)
- Một database PostgreSQL (tạo nhanh miễn phí trên [Supabase](https://supabase.com) hoặc [Neon](https://neon.tech))

### 2. Cài dependencies
```bash
npm install
```

### 3. Cấu hình môi trường
```bash
cp .env.example .env
```
Mở `.env` và điền tối thiểu:
- `DATABASE_URL` và `DIRECT_URL` (chuỗi kết nối PostgreSQL)
- `AUTH_SECRET` (tạo bằng `openssl rand -base64 32`)

Google login & các cổng thanh toán/bản đồ là **tùy chọn** — để trống vẫn chạy được.

### 4. Tạo schema & seed dữ liệu
```bash
npm run db:migrate      # tạo bảng (hoặc: npm run db:push)
npm run db:seed         # nạp 5 nhà hàng, menu, mã giảm giá, 3 tài khoản mẫu
```

### 5. Chạy dev
```bash
npm run dev
```
Mở http://localhost:3000

---

## 👤 Tài khoản dùng thử (sau khi seed)

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Khách hàng | `customer@ngon.vn` | `123456` |
| Nhà hàng | `restaurant@ngon.vn` | `123456` |
| Admin | `admin@ngon.vn` | `123456` |

---

## 📜 Scripts

| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Chạy dev server |
| `npm run build` | Build production (tự `prisma generate`) |
| `npm run start` | Chạy bản build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm run test` | Chạy unit test (Vitest) |
| `npm run db:migrate` | Prisma migrate (dev) |
| `npm run db:push` | Đồng bộ schema không tạo migration |
| `npm run db:seed` | Nạp dữ liệu mẫu |
| `npm run db:studio` | Mở Prisma Studio |

---

## 🧪 Test

Đã có unit test cho **tính phí ship theo khoảng cách** và **tính tổng giỏ hàng**
(logic thuần trong [`src/lib/pricing.ts`](src/lib/pricing.ts)):

```bash
npm run test
```

---

## 🗂️ Cấu trúc thư mục

```
src/
├── app/
│   ├── (main)/            # khu khách hàng (có header + footer)
│   │   ├── page.tsx       # trang chủ
│   │   ├── nha-hang/      # danh sách nhà hàng (Phase 2)
│   │   ├── gio-hang/      # giỏ hàng (Phase 3)
│   │   ├── tai-khoan/     # hồ sơ (cần đăng nhập)
│   │   ├── don-hang/      # đơn hàng (Phase 4)
│   │   └── yeu-thich/
│   ├── (auth)/            # đăng nhập / đăng ký (layout split-screen)
│   ├── admin/             # dashboard admin (role ADMIN)
│   ├── restaurant/        # dashboard nhà hàng (role RESTAURANT)
│   ├── api/
│   │   ├── auth/[...nextauth]/
│   │   └── register/
│   ├── layout.tsx         # root: fonts + Providers
│   └── globals.css        # design tokens + dark mode
├── components/
│   ├── ui/                # shadcn-style components
│   ├── layout/            # header, footer, user-menu
│   ├── home/              # hero
│   └── auth/
├── lib/
│   ├── db.ts              # Prisma client singleton
│   ├── pricing.ts         # phí ship + tổng giỏ (có test)
│   ├── session.ts         # guard server-side theo role
│   └── validations/       # zod schemas
├── auth.ts                # cấu hình Auth.js (Node)
├── auth.config.ts         # cấu hình Auth.js dùng ở Edge (middleware)
└── middleware.ts          # bảo vệ route theo role
prisma/
├── schema.prisma          # toàn bộ data model
└── seed.ts                # dữ liệu mẫu tiếng Việt
```

---

## 🔐 Bảo mật & phân quyền
- Phân quyền theo **role** ở cả [`middleware.ts`](src/middleware.ts) (route) lẫn
  [`lib/session.ts`](src/lib/session.ts) (server component / API).
- Validate input bằng **zod** ([`lib/validations`](src/lib/validations)).
- Mật khẩu hash bằng **bcrypt**.

---

## ☁️ Triển khai Vercel
1. Push code lên GitHub.
2. Import project vào [Vercel](https://vercel.com).
3. Thêm các biến môi trường (xem `.env.example`).
4. Build command mặc định `npm run build` (đã gồm `prisma generate`).
5. Chạy migrate trên DB production: `npx prisma migrate deploy` (qua CI hoặc local trỏ
   `DATABASE_URL` production), rồi `npm run db:seed` nếu muốn dữ liệu mẫu.

---

## 🧭 Lộ trình (Roadmap)

- [x] **Phase 1** — Khởi tạo, design system, layout, auth, Prisma schema, seed.
- [ ] **Phase 2** — Trang chủ (data thật) + danh sách/lọc nhà hàng + trang nhà hàng + chi tiết món.
- [x] **Phase 3** — Giỏ hàng + checkout + phí ship theo bản đồ + thanh toán (Stripe + COD).
- [x] **Phase 4** — Theo dõi đơn realtime + lịch sử + đánh giá + yêu thích + thông báo.
- [x] **Phase 5** — Dashboard nhà hàng (menu + đơn realtime + thống kê).
- [x] **Phase 6** — Dashboard admin + khuyến mãi + hoàn thiện UI/animation/mobile.

> 🎉 **Tất cả 6 phase đã hoàn thành.**
```
