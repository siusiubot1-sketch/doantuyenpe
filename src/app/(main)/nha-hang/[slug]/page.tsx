import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock, MapPin, Bike, Star, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RatingStars } from "@/components/rating-stars";
import { FavoriteButton } from "@/components/favorite-button";
import { MenuItemRow } from "@/components/menu-item-detail";
import { FloatingCartBar } from "@/components/floating-cart-bar";
import { getRestaurantBySlug } from "@/lib/queries/restaurants";
import { isOpenNow, distanceTo, deliveryEtaMin } from "@/lib/restaurant-utils";
import { formatVND, formatDistance } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const r = await getRestaurantBySlug(params.slug).catch(() => null);
  return { title: r?.name ?? "Nhà hàng" };
}

export default async function RestaurantPage({ params }: { params: { slug: string } }) {
  const restaurant = await getRestaurantBySlug(params.slug).catch(() => null);
  if (!restaurant) notFound();

  const open = isOpenNow(restaurant.openingHours);
  const distance = distanceTo(restaurant);
  const eta = deliveryEtaMin(restaurant.estimatedPrepMin, distance);
  const ref = { id: restaurant.id, name: restaurant.name, slug: restaurant.slug };

  return (
    <div className="pb-28">
      {/* Ảnh bìa */}
      <div className="relative h-52 w-full overflow-hidden sm:h-72">
        <Image
          src={restaurant.coverImage ?? "/placeholder.svg"}
          alt={restaurant.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <FavoriteButton restaurantId={restaurant.id} className="absolute right-4 top-4" size={20} />
      </div>

      <div className="container -mt-12 relative">
        {/* Thẻ thông tin nhà hàng */}
        <div className="rounded-3xl border bg-card p-5 shadow-soft-md sm:p-6">
          <div className="flex items-start gap-4">
            {restaurant.logoImage && (
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border bg-card shadow-soft">
                <Image src={restaurant.logoImage} alt="" fill sizes="64px" className="object-cover" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold tracking-tight">{restaurant.name}</h1>
                {open ? (
                  <Badge variant="success" className="gap-1">
                    <BadgeCheck className="h-3.5 w-3.5" /> Đang mở
                  </Badge>
                ) : (
                  <Badge variant="muted">Đã đóng cửa</Badge>
                )}
              </div>
              {restaurant.description && (
                <p className="mt-1 text-sm text-muted-foreground">{restaurant.description}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                <span className="flex items-center gap-1 font-semibold">
                  <Star className="h-4 w-4 fill-warning text-warning" />
                  {restaurant.ratingAvg.toFixed(1)}
                  <span className="font-normal text-muted-foreground">({restaurant.ratingCount})</span>
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-4 w-4 text-mint" /> {eta} phút
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Bike className="h-4 w-4 text-brand" /> {formatDistance(distance)}
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0" /> {restaurant.addressLine}, {restaurant.city}
              </p>
              {restaurant.freeShipThreshold != null && (
                <Badge variant="success" className="mt-3">
                  🚚 Miễn phí ship cho đơn từ {formatVND(restaurant.freeShipThreshold)}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Menu theo nhóm */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            {restaurant.menuGroups.map((group) => (
              <section key={group.id} id={`group-${group.id}`}>
                <h2 className="mb-3 font-display text-xl font-bold tracking-tight">{group.name}</h2>
                <div className="space-y-1.5">
                  {group.items.map((item) => (
                    <MenuItemRow key={item.id} item={item} restaurant={ref} />
                  ))}
                </div>
              </section>
            ))}
            {restaurant.menuGroups.length === 0 && (
              <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
                Nhà hàng chưa cập nhật thực đơn.
              </p>
            )}
          </div>

          {/* Đánh giá */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
            <div className="rounded-2xl border bg-card p-5 shadow-soft">
              <h3 className="font-display text-lg font-bold">Đánh giá</h3>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-3xl font-extrabold">{restaurant.ratingAvg.toFixed(1)}</span>
                <div>
                  <RatingStars value={restaurant.ratingAvg} />
                  <p className="text-xs text-muted-foreground">{restaurant.ratingCount} đánh giá</p>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="space-y-4">
                {restaurant.reviews.length === 0 && (
                  <p className="text-sm text-muted-foreground">Chưa có đánh giá nào.</p>
                )}
                {restaurant.reviews.slice(0, 6).map((rv) => (
                  <div key={rv.id} className="flex gap-3">
                    <Avatar className="h-9 w-9">
                      {rv.user.image && <AvatarImage src={rv.user.image} alt="" />}
                      <AvatarFallback>{rv.user.name?.[0] ?? "U"}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{rv.user.name ?? "Khách hàng"}</p>
                      <RatingStars value={rv.rating} size={13} />
                      {rv.comment && <p className="mt-1 text-sm text-muted-foreground">{rv.comment}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <FloatingCartBar />
    </div>
  );
}
