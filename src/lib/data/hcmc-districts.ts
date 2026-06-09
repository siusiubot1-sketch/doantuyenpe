/**
 * Toạ độ đại diện các quận/huyện TP.HCM — dùng để ước tính khoảng cách & phí ship
 * mà KHÔNG cần API geocoding. Khi có NEXT_PUBLIC_MAPBOX_TOKEN, người dùng có thể
 * tinh chỉnh điểm giao trên bản đồ để có toạ độ chính xác hơn.
 */
export interface DistrictCoord {
  name: string;
  lat: number;
  lng: number;
}

export const HCMC_DISTRICTS: DistrictCoord[] = [
  { name: "Quận 1", lat: 10.7769, lng: 106.7009 },
  { name: "Quận 3", lat: 10.7841, lng: 106.6845 },
  { name: "Quận 4", lat: 10.7578, lng: 106.7012 },
  { name: "Quận 5", lat: 10.7568, lng: 106.6667 },
  { name: "Quận 6", lat: 10.7466, lng: 106.6350 },
  { name: "Quận 7", lat: 10.7340, lng: 106.7215 },
  { name: "Quận 8", lat: 10.7240, lng: 106.6286 },
  { name: "Quận 10", lat: 10.7729, lng: 106.6680 },
  { name: "Quận 11", lat: 10.7639, lng: 106.6500 },
  { name: "Quận 12", lat: 10.8672, lng: 106.6413 },
  { name: "Quận Bình Thạnh", lat: 10.8106, lng: 106.7091 },
  { name: "Quận Phú Nhuận", lat: 10.7991, lng: 106.6802 },
  { name: "Quận Gò Vấp", lat: 10.8386, lng: 106.6655 },
  { name: "Quận Tân Bình", lat: 10.8014, lng: 106.6526 },
  { name: "Quận Tân Phú", lat: 10.7900, lng: 106.6280 },
  { name: "Quận Bình Tân", lat: 10.7651, lng: 106.6038 },
  { name: "TP. Thủ Đức", lat: 10.8499, lng: 106.7537 },
  { name: "Huyện Nhà Bè", lat: 10.6957, lng: 106.7299 },
  { name: "Huyện Bình Chánh", lat: 10.6878, lng: 106.5947 },
  { name: "Huyện Hóc Môn", lat: 10.8855, lng: 106.5947 },
];

export function districtByName(name?: string): DistrictCoord | undefined {
  return HCMC_DISTRICTS.find((d) => d.name === name);
}
