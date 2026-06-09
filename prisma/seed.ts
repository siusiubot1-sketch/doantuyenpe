/* eslint-disable no-console */
import { PrismaClient, Role, RestaurantStatus, DiscountType } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

/** Tạo slug tiếng Việt (bỏ dấu). */
function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const img = (id: string, w = 600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

// Giờ mở cửa mặc định: 8:00 - 22:00 mọi ngày
function defaultHours(restaurantId: string) {
  return Array.from({ length: 7 }, (_, day) => ({
    restaurantId,
    dayOfWeek: day,
    openTime: "08:00",
    closeTime: "22:00",
    isClosed: false,
  }));
}

// --------------------------- DỮ LIỆU MẪU -----------------------------

const CATEGORIES = [
  { name: "Cơm", icon: "🍚" },
  { name: "Lẩu", icon: "🍲" },
  { name: "Trà sữa", icon: "🧋" },
  { name: "Bún & Phở", icon: "🍜" },
  { name: "Đồ nướng", icon: "🍢" },
  { name: "Gà rán", icon: "🍗" },
  { name: "Healthy", icon: "🥗" },
  { name: "Tráng miệng", icon: "🍰" },
];

// 5 nhà hàng, mỗi nhà hàng 8–12 món, giá VND thực tế.
const RESTAURANTS = [
  {
    name: "Cơm Tấm Sài Gòn",
    category: "Cơm",
    description: "Cơm tấm sườn bì chả chuẩn vị Sài Gòn, sườn nướng thơm lừng.",
    cover: img("photo-1512058564366-18510be2db19", 1200),
    logo: img("photo-1555126634-323283e090fa", 200),
    city: "TP.HCM",
    addressLine: "12 Nguyễn Trãi, Quận 1",
    lat: 10.7689,
    lng: 106.6953,
    featured: true,
    groups: {
      "Cơm tấm": [
        ["Cơm tấm sườn bì chả", 55000, true, img("photo-1603133872878-684f208fb84b")],
        ["Cơm tấm sườn nướng", 49000, true, img("photo-1512058564366-18510be2db19")],
        ["Cơm tấm gà nướng", 47000, false, img("photo-1598515214211-89d3c73ae83b")],
        ["Cơm tấm chả trứng", 45000, false, img("photo-1567620905732-2d1ec7ab7445")],
      ],
      "Món thêm": [
        ["Chả trứng hấp", 15000, false, img("photo-1606755962773-d324e9a13086")],
        ["Trứng ốp la", 10000, false, img("photo-1525351484163-7529414344d8")],
        ["Canh khổ qua", 18000, false, img("photo-1547592180-85f173990554")],
      ],
      "Đồ uống": [
        ["Trà đá", 5000, false, img("photo-1556679343-c7306c1976bc")],
        ["Nước sâm", 12000, false, img("photo-1571805618149-6f9a6f0f8b3c")],
      ],
    },
  },
  {
    name: "Lẩu Thái Tom Yum",
    category: "Lẩu",
    description: "Lẩu Thái chua cay đậm đà, hải sản tươi, nước lẩu nấu chuẩn công thức.",
    cover: img("photo-1569718212165-3a8278d5f624", 1200),
    logo: img("photo-1559314809-0d155014e29e", 200),
    city: "TP.HCM",
    addressLine: "88 Lê Lợi, Quận 1",
    lat: 10.7724,
    lng: 106.7009,
    featured: true,
    groups: {
      "Lẩu": [
        ["Lẩu Thái hải sản (2-3 người)", 299000, true, img("photo-1569718212165-3a8278d5f624")],
        ["Lẩu Thái bò (2-3 người)", 259000, true, img("photo-1582878826629-29b7ad1cdc43")],
        ["Lẩu gà lá é", 249000, false, img("photo-1547928576-b822bc410bdf")],
      ],
      "Topping nhúng lẩu": [
        ["Tôm sú tươi (250g)", 89000, false, img("photo-1565680018434-b513d5e5fd47")],
        ["Bò Mỹ thái lát (200g)", 79000, true, img("photo-1607330289024-1535c6b4e1c1")],
        ["Nấm thập cẩm", 45000, false, img("photo-1504674900247-0877df9cc836")],
        ["Mì trứng / bún tươi", 20000, false, img("photo-1612929633738-8fe44f7ec841")],
        ["Rau nhúng tổng hợp", 35000, false, img("photo-1540420773420-3366772f4999")],
      ],
      "Đồ uống": [
        ["Trà tắc", 18000, false, img("photo-1556679343-c7306c1976bc")],
        ["Bia (lon)", 22000, false, img("photo-1608270586620-248524c67de9")],
      ],
    },
  },
  {
    name: "TocoToco Trà Sữa",
    category: "Trà sữa",
    description: "Trà sữa trân châu đường đen, topping đa dạng, nguyên liệu tươi mỗi ngày.",
    cover: img("photo-1558857563-b371033873b8", 1200),
    logo: img("photo-1576092768241-dec231879fc3", 200),
    city: "TP.HCM",
    addressLine: "45 Phạm Ngũ Lão, Quận 1",
    lat: 10.7674,
    lng: 106.6921,
    featured: true,
    groups: {
      "Trà sữa": [
        ["Trà sữa trân châu đường đen", 45000, true, img("photo-1558857563-b371033873b8")],
        ["Trà sữa matcha", 42000, true, img("photo-1515823064-d6e0c04616a7")],
        ["Trà sữa khoai môn", 42000, false, img("photo-1541658016709-82535e94bc69")],
        ["Hồng trà sữa", 38000, false, img("photo-1571091718767-18b5b1457add")],
      ],
      "Trà trái cây": [
        ["Trà đào cam sả", 40000, true, img("photo-1497534446932-c925b458314a")],
        ["Trà vải", 38000, false, img("photo-1571805618149-6f9a6f0f8b3c")],
        ["Trà chanh giã tay", 32000, false, img("photo-1556679343-c7306c1976bc")],
      ],
      "Topping": [
        ["Trân châu đen", 8000, false, img("photo-1576092768241-dec231879fc3")],
        ["Pudding trứng", 10000, false, img("photo-1488477181946-6428a0291777")],
        ["Thạch phô mai", 10000, false, img("photo-1563805042-7684c019e1cb")],
      ],
    },
  },
  {
    name: "Phở Hà Nội Xưa",
    category: "Bún & Phở",
    description: "Phở bò gia truyền, nước dùng ninh xương 12 tiếng, bánh phở tươi.",
    cover: img("photo-1582878826629-29b7ad1cdc43", 1200),
    logo: img("photo-1569718212165-3a8278d5f624", 200),
    city: "TP.HCM",
    addressLine: "203 Cách Mạng Tháng 8, Quận 3",
    lat: 10.7836,
    lng: 106.6829,
    featured: false,
    groups: {
      "Phở": [
        ["Phở bò tái", 50000, true, img("photo-1582878826629-29b7ad1cdc43")],
        ["Phở bò chín", 50000, false, img("photo-1591814468924-caf88d1232e1")],
        ["Phở tái nạm gầu", 60000, true, img("photo-1503764654157-72d979d9af2f")],
        ["Phở gà", 48000, false, img("photo-1604908176997-125f25cc6f3d")],
      ],
      "Món thêm": [
        ["Trứng chần", 10000, false, img("photo-1525351484163-7529414344d8")],
        ["Quẩy nóng", 12000, false, img("photo-1509440159596-0249088772ff")],
        ["Gân bò thêm", 25000, false, img("photo-1607330289024-1535c6b4e1c1")],
      ],
      "Đồ uống": [
        ["Trà đá", 5000, false, img("photo-1556679343-c7306c1976bc")],
        ["Cà phê sữa đá", 25000, false, img("photo-1461023058943-07fcbe16d735")],
      ],
    },
  },
  {
    name: "Gà Rán Crispy King",
    category: "Gà rán",
    description: "Gà rán giòn rụm, burger, khoai tây chiên. Combo no nê cho cả nhóm.",
    cover: img("photo-1513185158878-8d8c2a2a3da3", 1200),
    logo: img("photo-1513185158878-8d8c2a2a3da3", 200),
    city: "TP.HCM",
    addressLine: "67 Hai Bà Trưng, Quận 1",
    lat: 10.7805,
    lng: 106.7009,
    featured: true,
    groups: {
      "Gà rán": [
        ["Gà rán giòn (1 miếng)", 32000, true, img("photo-1513185158878-8d8c2a2a3da3")],
        ["Combo 3 miếng gà", 89000, true, img("photo-1569058242253-92a9c755a0ec")],
        ["Combo 6 miếng gà", 165000, false, img("photo-1513185158878-8d8c2a2a3da3")],
        ["Gà sốt cay Hàn Quốc", 45000, true, img("photo-1610057099443-fde8c4d50f91")],
      ],
      "Burger & Mì Ý": [
        ["Burger gà giòn", 49000, false, img("photo-1568901346375-23c9450c58cd")],
        ["Burger bò phô mai", 55000, false, img("photo-1571091718767-18b5b1457add")],
        ["Mì Ý sốt bò bằm", 52000, false, img("photo-1621996346565-e3dbc646d9a9")],
      ],
      "Món thêm & Nước": [
        ["Khoai tây chiên (vừa)", 25000, false, img("photo-1576107232684-1279f390859f")],
        ["Pepsi (lon)", 15000, false, img("photo-1554866585-cd94860890b7")],
        ["Nước cam ép", 28000, false, img("photo-1571805618149-6f9a6f0f8b3c")],
      ],
    },
  },
];

const PROMOTIONS = [
  {
    code: "NGON30",
    title: "Giảm 30% đơn đầu tiên",
    description: "Giảm 30% tối đa 50.000₫ cho đơn từ 100.000₫.",
    type: DiscountType.PERCENT,
    value: 30,
    maxDiscount: 50000,
    minOrder: 100000,
  },
  {
    code: "FREESHIP",
    title: "Miễn phí giao hàng",
    description: "Giảm 20.000₫ phí ship cho đơn từ 80.000₫.",
    type: DiscountType.FIXED,
    value: 20000,
    minOrder: 80000,
  },
  {
    code: "TRASUA15",
    title: "Giảm 15K trà sữa",
    description: "Giảm ngay 15.000₫ cho đơn từ 60.000₫.",
    type: DiscountType.FIXED,
    value: 15000,
    minOrder: 60000,
  },
];

async function main() {
  console.log("🌱 Bắt đầu seed dữ liệu...");

  // Xoá dữ liệu cũ (theo thứ tự khoá ngoại)
  await db.orderStatusHistory.deleteMany();
  await db.orderItem.deleteMany();
  await db.payment.deleteMany();
  await db.review.deleteMany();
  await db.order.deleteMany();
  await db.cartItem.deleteMany();
  await db.cart.deleteMany();
  await db.favorite.deleteMany();
  await db.itemOption.deleteMany();
  await db.itemOptionGroup.deleteMany();
  await db.itemVariant.deleteMany();
  await db.menuItem.deleteMany();
  await db.menuGroup.deleteMany();
  await db.openingHour.deleteMany();
  await db.promotion.deleteMany();
  await db.restaurant.deleteMany();
  await db.category.deleteMany();
  await db.notification.deleteMany();
  await db.rider.deleteMany();
  await db.account.deleteMany();
  await db.session.deleteMany();
  await db.user.deleteMany();

  // 1) Danh mục
  const categoryMap = new Map<string, string>();
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    const cat = await db.category.create({
      data: { name: c.name, slug: slugify(c.name), icon: c.icon, sortOrder: i },
    });
    categoryMap.set(c.name, cat.id);
  }
  console.log(`✅ ${CATEGORIES.length} danh mục`);

  // 2) Tài khoản thử nghiệm
  const passwordHash = await bcrypt.hash("123456", 10);

  const admin = await db.user.create({
    data: {
      name: "Quản trị viên",
      email: "admin@ngon.vn",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const customer = await db.user.create({
    data: {
      name: "Nguyễn Văn An",
      email: "customer@ngon.vn",
      phone: "0901234567",
      passwordHash,
      role: Role.CUSTOMER,
      cart: { create: {} },
      addresses: {
        create: {
          label: "Nhà",
          recipient: "Nguyễn Văn An",
          phone: "0901234567",
          line: "27 Nguyễn Huệ",
          ward: "Bến Nghé",
          district: "Quận 1",
          city: "TP.HCM",
          lat: 10.7743,
          lng: 106.7038,
          isDefault: true,
        },
      },
    },
  });

  const restaurantOwner = await db.user.create({
    data: {
      name: "Chủ Nhà Hàng",
      email: "restaurant@ngon.vn",
      phone: "0907654321",
      passwordHash,
      role: Role.RESTAURANT,
    },
  });

  console.log("✅ 3 tài khoản: admin / customer / restaurant (mật khẩu: 123456)");

  // 3) Nhà hàng + menu
  for (let r = 0; r < RESTAURANTS.length; r++) {
    const data = RESTAURANTS[r];
    const restaurant = await db.restaurant.create({
      data: {
        // Nhà hàng đầu tiên gán cho tài khoản chủ nhà hàng để demo dashboard
        ownerId: r === 0 ? restaurantOwner.id : null,
        name: data.name,
        slug: slugify(data.name),
        description: data.description,
        coverImage: data.cover,
        logoImage: data.logo,
        phone: "028" + (1000000 + r),
        status: RestaurantStatus.ACTIVE,
        addressLine: data.addressLine,
        city: data.city,
        lat: data.lat,
        lng: data.lng,
        categoryId: categoryMap.get(data.category) ?? null,
        isFeatured: data.featured,
        ratingAvg: 4.3 + Math.round(Math.random() * 6) / 10, // 4.3 - 4.9
        ratingCount: 50 + Math.floor(Math.random() * 450),
        freeShipThreshold: 200000,
        minOrder: 30000,
        estimatedPrepMin: 15 + r * 3,
      },
    });

    await db.openingHour.createMany({ data: defaultHours(restaurant.id) });

    let groupOrder = 0;
    for (const [groupName, items] of Object.entries(data.groups)) {
      const group = await db.menuGroup.create({
        data: { restaurantId: restaurant.id, name: groupName, sortOrder: groupOrder++ },
      });

      let itemOrder = 0;
      for (const [name, price, bestSeller, image] of items as [
        string,
        number,
        boolean,
        string,
      ][]) {
        const item = await db.menuItem.create({
          data: {
            restaurantId: restaurant.id,
            groupId: group.id,
            name,
            description: `${name} — thơm ngon, chế biến tươi mỗi ngày.`,
            image,
            basePrice: price,
            isAvailable: true,
            isBestSeller: bestSeller,
            soldCount: Math.floor(Math.random() * 800),
            sortOrder: itemOrder++,
          },
        });

        // Thêm biến thể size cho món đồ uống / cơm để demo
        if (/trà sữa|trà|cơm|burger|phở|lẩu/i.test(name)) {
          await db.itemVariant.createMany({
            data: [
              { menuItemId: item.id, name: "Vừa", priceDelta: 0, isDefault: true },
              { menuItemId: item.id, name: "Lớn", priceDelta: 10000, isDefault: false },
            ],
          });
        }

        // Nhóm topping cho trà sữa
        if (/trà sữa/i.test(name)) {
          const og = await db.itemOptionGroup.create({
            data: { menuItemId: item.id, name: "Topping", minSelect: 0, maxSelect: 3 },
          });
          await db.itemOption.createMany({
            data: [
              { optionGroupId: og.id, name: "Trân châu đen", priceDelta: 8000 },
              { optionGroupId: og.id, name: "Pudding trứng", priceDelta: 10000 },
              { optionGroupId: og.id, name: "Thạch phô mai", priceDelta: 10000 },
            ],
          });
          const sugar = await db.itemOptionGroup.create({
            data: { menuItemId: item.id, name: "Mức đường", minSelect: 1, maxSelect: 1 },
          });
          await db.itemOption.createMany({
            data: [
              { optionGroupId: sugar.id, name: "100% đường", priceDelta: 0 },
              { optionGroupId: sugar.id, name: "70% đường", priceDelta: 0 },
              { optionGroupId: sugar.id, name: "50% đường", priceDelta: 0 },
            ],
          });
        }
      }
    }

    // Một vài đánh giá mẫu
    await db.review.create({
      data: {
        userId: customer.id,
        restaurantId: restaurant.id,
        rating: 5,
        comment: "Món ngon, giao nhanh, đóng gói cẩn thận. Sẽ ủng hộ tiếp!",
      },
    });

    console.log(`✅ Nhà hàng: ${data.name}`);
  }

  // 4) Khuyến mãi toàn sàn
  for (const p of PROMOTIONS) {
    await db.promotion.create({
      data: {
        code: p.code,
        title: p.title,
        description: p.description,
        type: p.type,
        value: p.value,
        maxDiscount: p.maxDiscount ?? null,
        minOrder: p.minOrder,
        usageLimit: 1000,
        perUserLimit: 1,
        isActive: true,
      },
    });
  }
  console.log(`✅ ${PROMOTIONS.length} mã khuyến mãi`);

  // 5) Vài thông báo cho khách
  await db.notification.createMany({
    data: [
      {
        userId: customer.id,
        type: "PROMOTION",
        title: "🎉 Giảm 30% đơn đầu tiên",
        body: "Dùng mã NGON30 cho đơn từ 100.000₫.",
        link: "/khuyen-mai",
      },
      {
        userId: customer.id,
        type: "SYSTEM",
        title: "Chào mừng đến với Tuyên Food!",
        body: "Khám phá hàng nghìn món ăn ngon quanh bạn.",
      },
    ],
  });

  console.log("🎉 Seed hoàn tất!");
  console.log("\nĐăng nhập thử:");
  console.log("  👤 customer@ngon.vn / 123456");
  console.log("  🍴 restaurant@ngon.vn / 123456");
  console.log("  🛡️  admin@ngon.vn / 123456");
}

main()
  .catch((e) => {
    console.error("❌ Seed lỗi:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
