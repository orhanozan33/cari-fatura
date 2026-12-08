import { useState } from "react";
import { Plus, ShoppingBag } from "lucide-react";
import { useApp, fmt, fmtDate } from "./store";
import { useT } from "./i18n";
import { Badge, Button, Card, Chips, Empty, PageHeader, TYPE, cx } from "./ui";
import { SALE_STATUS } from "./SaleDetail";

export default function Sales({ onNewSale, openSheet }) {
  const { biz } = useApp();
  const t = useT();
  const [filter, setFilter] = useState("all");
  const list = biz.sales.filter((s) => filter === "all" || (filter === "cancelled" ? s.status !== "active" : s.type === filter && s.status === "active"));

  return (
    <div className="pb-8 animate-fade-up" data-testid="sales-screen">
      <PageHeader
        title={t("sales")}
        subtitle={`${biz.sales.length} satış kaydı`}
        action={
          <Button variant="outline" className="h-11 min-h-0 px-4" onClick={onNewSale} data-testid="sales-new-button">
            <Plus className="h-4 w-4" /> Yeni
          </Button>
        }
      />
      <Chips testId="sales-filter" value={filter} onChange={setFilter} options={[{ value: "all", label: "Tümü" }, { value: "carili", label: "Carili" }, { value: "pesin", label: "Peşin" }, { value: "cancelled", label: "İptaller" }]} />
      {list.length === 0 ? (
        <Empty icon={ShoppingBag} title="Bu filtrede satış yok" text="Yeni bir satış ekleyin, burada görünecek." testId="sales-empty" />
      ) : (
        <div className="space-y-3 px-5">
          {list.map((s) => (
            <Card key={s.id} className="transition-colors hover:border-slate-300">
              <button className="flex min-h-[76px] w-full items-center gap-3 p-4 text-left" onClick={() => openSheet({ type: "sale", id: s.id })} data-testid={`sale-card-${s.id}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold tracking-wide text-[#1f3a5f]">{s.no}</p>
                  <p className="line-clamp-2 text-[15px] font-semibold text-slate-900">{s.customerName}</p>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    {fmtDate(s.date)} · {s.items.reduce((n, i) => n + i.qty, 0)} ürün
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={cx("tnum text-[17px] font-bold", s.status === "cancelled" ? "text-slate-400 line-through" : "text-slate-900")} data-testid={`sale-total-${s.id}`}>
                    {fmt(s.total, s.currency)}
                  </p>
                  <div className="mt-1 flex flex-wrap justify-end gap-1">
                    <Badge tone={TYPE[s.type].tone}>{TYPE[s.type].label}</Badge>
                    {s.status !== "active" && <Badge tone={SALE_STATUS[s.status].tone}>{SALE_STATUS[s.status].label}</Badge>}
                  </div>
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
