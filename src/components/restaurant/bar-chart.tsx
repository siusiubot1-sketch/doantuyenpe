import { formatCompact } from "@/lib/utils";

/** Biểu đồ cột đơn giản (CSS thuần, không cần thư viện) cho doanh thu theo ngày. */
export function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-48 items-end justify-between gap-2">
      {data.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-2">
          <span className="text-[10px] font-medium text-muted-foreground">
            {d.value > 0 ? formatCompact(d.value) : ""}
          </span>
          <div className="flex w-full flex-1 items-end">
            <div
              className="w-full rounded-t-lg bg-brand-gradient transition-all hover:brightness-110"
              style={{ height: `${Math.max(4, (d.value / max) * 100)}%` }}
              title={`${d.label}: ${d.value.toLocaleString("vi-VN")}₫`}
            />
          </div>
          <span className="text-xs font-medium text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Danh sách thanh ngang (top món bán chạy). */
export function HBarList({ data }: { data: { name: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Chưa có dữ liệu</p>;
  }
  return (
    <div className="space-y-3">
      {data.map((d, i) => (
        <div key={i}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="line-clamp-1 font-medium">{i + 1}. {d.name}</span>
            <span className="shrink-0 text-muted-foreground">{d.value} phần</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-mint" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
