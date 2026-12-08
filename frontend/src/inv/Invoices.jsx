import { useState } from "react";
import { FileText } from "lucide-react";
import { useApp, fmt, fmtDate } from "./store";
import { useT } from "./i18n";
import { Badge, Card, Chips, Empty, PageHeader, STATUS } from "./ui";

export const InvoiceCard = ({ inv, onOpen }) => (
  <Card className="transition-colors hover:border-slate-300">
    <button className="flex min-h-[76px] w-full items-center gap-3 p-4 text-left" onClick={onOpen} data-testid={`invoice-card-${inv.id}`}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8eef6] text-[#1f3a5f]">
        <FileText className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-bold tracking-wide text-[#1f3a5f]">{inv.no}</p>
        <p className="line-clamp-1 text-[15px] font-semibold text-slate-900">{inv.customerName}</p>
        <p className="text-xs text-slate-500">{fmtDate(inv.date)} · {inv.carili ? "Carili" : "Carisiz"}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="tnum text-[17px] font-bold text-slate-900">{fmt(inv.total, inv.currency)}</p>
        <div className="mt-1">
          <Badge tone={STATUS[inv.status].tone} data-testid={`invoice-status-${inv.id}`}>
            {STATUS[inv.status].label}
          </Badge>
        </div>
      </div>
    </button>
  </Card>
);

const FILTERS = [
  { value: "all", label: "Tümü" },
  { value: "pending", label: "Beklemede" },
  { value: "paid", label: "Ödendi" },
  { value: "carili", label: "Carili" },
  { value: "carisiz", label: "Carisiz" },
];

export default function Invoices({ openSheet }) {
  const { biz } = useApp();
  const t = useT();
  const [filter, setFilter] = useState("all");
  const match = (i) => filter === "all" || i.status === filter || (filter === "carili" && i.carili) || (filter === "carisiz" && !i.carili);
  const list = biz.invoices.filter(match);
  const pending = biz.invoices.filter((i) => i.status === "pending").length;

  return (
    <div className="pb-8 animate-fade-up" data-testid="invoices-screen">
      <PageHeader title={t("invoices")} subtitle={`${biz.invoices.length} fatura · ${pending} beklemede`} />
      <Chips testId="invoices-filter" value={filter} onChange={setFilter} options={FILTERS} />
      {list.length === 0 ? (
        <Empty icon={FileText} title="Bu filtrede fatura yok" text="Satış yaptığınızda faturalar otomatik oluşur." testId="invoices-empty" />
      ) : (
        <div className="space-y-3 px-5">
          {list.map((inv) => (
            <InvoiceCard key={inv.id} inv={inv} onOpen={() => openSheet({ type: "invoice", id: inv.id })} />
          ))}
        </div>
      )}
    </div>
  );
}
