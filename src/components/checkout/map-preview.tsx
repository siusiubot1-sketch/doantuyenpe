"use client";

import * as React from "react";
import { MapPin, Store, Navigation } from "lucide-react";
import "mapbox-gl/dist/mapbox-gl.css";
import { haversineKm, type LatLng } from "@/lib/pricing";
import { formatDistance } from "@/lib/utils";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

interface MapPreviewProps {
  restaurant: LatLng & { name?: string };
  delivery: LatLng;
  /** Vị trí tài xế (khi đang giao) — hiển thị ghim di chuyển. */
  rider?: LatLng | null;
  /** Cho phép kéo ghim điểm giao để tinh chỉnh toạ độ (chỉ khi có Mapbox). */
  onPick?: (p: LatLng) => void;
}

/**
 * Bản đồ giao hàng. Nếu có NEXT_PUBLIC_MAPBOX_TOKEN -> bản đồ Mapbox tương tác
 * (ghim điểm giao có thể kéo). Nếu không -> hiển thị "bản đồ tĩnh" minh hoạ +
 * khoảng cách (vẫn đủ để ước tính phí ship).
 */
export function MapPreview({ restaurant, delivery, rider, onPick }: MapPreviewProps) {
  const distance = haversineKm(restaurant, delivery);

  if (!MAPBOX_TOKEN) {
    return <StaticMap restaurant={restaurant} distance={distance} rider={rider} />;
  }
  return <LiveMap restaurant={restaurant} delivery={delivery} rider={rider} onPick={onPick} distance={distance} />;
}

/** Bản đồ Mapbox thật. */
function LiveMap({
  restaurant,
  delivery,
  rider,
  onPick,
  distance,
}: MapPreviewProps & { distance: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<any>(null);
  const markerRef = React.useRef<any>(null);
  const riderMarkerRef = React.useRef<any>(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const mapboxgl = (await import("mapbox-gl")).default;
      if (cancelled || !ref.current || mapRef.current) return;
      mapboxgl.accessToken = MAPBOX_TOKEN as string;

      const map = new mapboxgl.Map({
        container: ref.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [delivery.lng, delivery.lat],
        zoom: 13,
      });
      mapRef.current = map;

      // Ghim nhà hàng (cố định)
      new mapboxgl.Marker({ color: "#e8552d" })
        .setLngLat([restaurant.lng, restaurant.lat])
        .setPopup(new mapboxgl.Popup().setText(restaurant.name ?? "Nhà hàng"))
        .addTo(map);

      // Ghim điểm giao (kéo được)
      const marker = new mapboxgl.Marker({ color: "#16a34a", draggable: !!onPick })
        .setLngLat([delivery.lng, delivery.lat])
        .addTo(map);
      marker.on("dragend", () => {
        const { lat, lng } = marker.getLngLat();
        onPick?.({ lat, lng });
      });
      markerRef.current = marker;

      // Ghim tài xế (nếu đang giao)
      if (rider) {
        const el = document.createElement("div");
        el.textContent = "🛵";
        el.style.fontSize = "26px";
        riderMarkerRef.current = new mapboxgl.Marker({ element: el })
          .setLngLat([rider.lng, rider.lat])
          .addTo(map);
      }
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cập nhật vị trí ghim khi đổi địa chỉ từ bên ngoài
  React.useEffect(() => {
    markerRef.current?.setLngLat([delivery.lng, delivery.lat]);
    mapRef.current?.setCenter([delivery.lng, delivery.lat]);
  }, [delivery.lat, delivery.lng]);

  // Cập nhật vị trí tài xế
  React.useEffect(() => {
    if (rider) riderMarkerRef.current?.setLngLat([rider.lng, rider.lat]);
  }, [rider?.lat, rider?.lng]);

  return (
    <div className="overflow-hidden rounded-2xl border">
      <div ref={ref} className="h-56 w-full" />
      <div className="flex items-center gap-2 bg-card px-4 py-2 text-sm text-muted-foreground">
        <Navigation className="h-4 w-4 text-brand" /> Cách nhà hàng {formatDistance(distance)} · kéo
        ghim xanh để chỉnh điểm giao
      </div>
    </div>
  );
}

/** Bản đồ tĩnh minh hoạ khi chưa có Mapbox token. */
function StaticMap({
  restaurant,
  distance,
  rider,
}: {
  restaurant: { name?: string };
  distance: number;
  rider?: LatLng | null;
}) {
  return (
    <div className="relative h-56 overflow-hidden rounded-2xl border bg-mesh-warm">
      {/* lưới đường giả lập */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--border)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      {/* đường nối */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <line x1="22%" y1="68%" x2="74%" y2="30%" stroke="hsl(var(--brand))" strokeWidth="3" strokeDasharray="7 6" />
      </svg>
      <div className="absolute left-[18%] top-[60%] flex flex-col items-center">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white shadow-brand">
          <Store className="h-5 w-5" />
        </span>
        <span className="mt-1 rounded-full bg-card px-2 py-0.5 text-xs font-medium shadow-soft">
          {restaurant.name ?? "Nhà hàng"}
        </span>
      </div>
      {rider && (
        <div className="absolute left-[46%] top-[44%] text-2xl drop-shadow">🛵</div>
      )}
      <div className="absolute right-[20%] top-[22%] flex flex-col items-center">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-mint text-white shadow-soft">
          <MapPin className="h-5 w-5" />
        </span>
        <span className="mt-1 rounded-full bg-card px-2 py-0.5 text-xs font-medium shadow-soft">Điểm giao</span>
      </div>
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-card/90 px-3 py-1 text-xs font-medium shadow-soft backdrop-blur">
        📍 Khoảng cách ~{formatDistance(distance)} đến điểm giao
      </div>
    </div>
  );
}
