import { useState } from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, round2, METHODS } from "./store";
import { downloadCsv } from "./pdf";
import { Button, Card, Chips, Sheet } from "./ui";

const sum = (a, f) => round2(a.reduce((s, x) => s + f(x), 0));

const Bar = ({ label, value, max, text }) => (
  <div>
    <div className="flex justify-between text-[13px]">
      <span className="truncate font-medium text-slate-700">{label}</span>
      <span className="tnum shrink-0 font-semibold text-slate-900">{text}</span>
    </div>
    <div className="mt-1 h-2 rounded-full bg-slate-100">
      <div className="h-2 rounded-full bg-[#1f3a5f]" style={{ width: `${max ? Math.max(2, (value / max) * 100) : 0}%` }} />
    </div>
  </div>
);

const H = ({ children }) => <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">{children}</p>;

export default function Reports({ onClose }) {
  const { biz, guard } = useApp();
  const [days, setDays] = useState("30");
  const cur = biz.setup.currency;
  const since = Date.now() - Number(days) * 864e5;
  const sales = biz.sales.filter((s) => s.status === "active" && new Date(s.date) >= since);
  const total = sum(sales, (s) => s.total);
  const carili = sum(sales.filter((s) => s.type === "carili"), (s) => s.total);

  const week = [...Array(7)].map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 864e5);
    return { label: d.toLocaleDateString("tr-TR", { weekday: "short" }), value: sum(biz.sales.filter((s) => s.status === "active" && new Date(s.date).toDateString() === d.toDateString()), (s) => s.total) };
  });
  const weekMax = Math.max(...week.map((w) => w.value), 1);

  const byProduct = {};
  sales.forEach((s) => s.items.forEach((it) => {
    byProduct[it.name] = byProduct[it.name] || { qty: 0, rev: 0 };
    byProduct[it.name].qty += it.qty;
    byProduct[it.name].rev = round2(byProduct[it.name].rev + it.price * it.qty);
  }));
  const top = Object.entries(byProduct).sort((a, b) => b[1].rev - a[1].rev).slice(0, 5);

  const byMethod = {};
  biz.payments.filter((p) => p.status === "succeeded" && new Date(p.date) >= since).forEach((p) => { byMethod[p.method] = round2((byMethod[p.method] || 0) + p.amount); });
  const methods = Object.entries(byMethod);

  const csv = guard("manager", () => {
    downloadCsv([["Satış no", "Tarih", "Müşteri", "Tür", "Toplam", "Para birimi"], ...sales.map((s) => [s.no, new Date(s.date).toLocaleDateString("tr-TR"), s.customerName, s.type === "carili" ? "Carili" : "Peşin", s.total.toFixed(2), s.currency])], `satis-raporu-${days}-gun.csv`);
    toast.success("CSV indirildi");
  });

  return (
    <Sheet title="Satış raporları" onClose={onClose} testId="reports-sheet">
      <div className="pt-5">
        <Chips testId="reports-period" value={days} onChange={setDays} options={[{ value: "7", label: "Son 7 gün" }, { value: "30", label: "Son 30 gün" }, { value: "365", label: "Son 1 yıl" }]} />
        <div className="space-y-4 px-5 pb-6">
          <div className="grid grid-cols-2 gap-3">
            <Card className="col-span-2 p-4">
              <p className="text-[13px] font-medium text-slate-500">Toplam satış</p>
              <p className="tnum mt-2 text-[26px] font-bold leading-none text-slate-900" data-testid="reports-total">{fmt(total, cur)}</p>
            </Card>
            <Card className="p-4">
              <p className="text-[13px] font-medium text-slate-500">Satış adedi</p>
              <p className="tnum mt-2 text-[22px] font-bold leading-none text-slate-900" data-testid="reports-count">{sales.length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-[13px] font-medium text-slate-500">Ortalama sepet</p>
              <p className="tnum mt-2 text-[22px] font-bold leading-none text-slate-900">{fmt(sales.length ? total / sales.length : 0, cur)}</p>
            </Card>
          </div>
          <Card className="p-4" data-testid="reports-week-chart">
            <H>Son 7 gün</H>
            <div className="flex h-32 items-end gap-2">
              {week.map((w, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <div className="w-full rounded-t-md bg-[#1f3a5f]" style={{ height: `${Math.max(3, (w.value / weekMax) * 100)}%`, opacity: w.value ? 1 : 0.15 }} title={fmt(w.value, cur)} />
                  <span className="text-[11px] font-medium text-slate-500">{w.label}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card className="space-y-3 p-4">
            <H>Carili / Peşin</H>
            <Bar label="Carili" value={carili} max={total} text={fmt(carili, cur)} />
            <Bar label="Peşin" value={total - carili} max={total} text={fmt(total - carili, cur)} />
          </Card>
          <Card className="space-y-3 p-4" data-testid="reports-top-products">
            <H>En çok satan ürünler</H>
            {top.length ? top.map(([name, v]) => <Bar key={name} label={`${name} × ${v.qty}`} value={v.rev} max={top[0][1].rev} text={fmt(v.rev, cur)} />) : <p className="text-sm text-slate-500">Bu dönemde satış yok.</p>}
          </Card>
          <Card className="space-y-3 p-4">
            <H>Tahsilat yöntemleri</H>
            {methods.length ? methods.map(([m, v]) => <Bar key={m} label={METHODS[m]} value={Math.abs(v)} max={Math.max(...methods.map((x) => Math.abs(x[1])))} text={fmt(v, cur)} />) : <p className="text-sm text-slate-500">Bu dönemde tahsilat yok.</p>}
          </Card>
          <Button variant="outline" className="w-full" onClick={csv} data-testid="reports-csv-button">
            <FileDown className="h-4 w-4" /> CSV olarak indir
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
