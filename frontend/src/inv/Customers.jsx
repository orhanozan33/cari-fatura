import { useState } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import { useApp, fmt } from "./store";
import { useT } from "./i18n";
import { Badge, Button, Card, Empty, PageHeader, cx, initials, inputCls } from "./ui";

export const BalanceList = ({ balance, size = "base" }) => {
  const entries = Object.entries(balance);
  const open = entries.filter(([, v]) => v > 0);
  const show = open.length ? open : entries.slice(0, 1);
  return show.map(([code, v]) => (
    <p key={code} className={cx("tnum font-bold text-slate-900", size === "lg" ? "text-[28px]" : "text-[16px]")}>
      {fmt(v, code)} <span className="text-xs font-medium text-slate-400">{code}</span>
    </p>
  ));
};

const isOpen = (c) => Object.values(c.balance).some((v) => v > 0);

export default function Customers({ openSheet }) {
  const { biz } = useApp();
  const t = useT();
  const [q, setQ] = useState("");
  const list = biz.customers.filter((c) => `${c.name} ${c.phone} ${c.email}`.toLocaleLowerCase("tr-TR").includes(q.toLocaleLowerCase("tr-TR")));

  return (
    <div className="pb-8 animate-fade-up" data-testid="customers-screen">
      <PageHeader
        title={t("customers")}
        subtitle={`${biz.customers.length} cari hesap`}
        action={
          <Button variant="outline" className="h-11 min-h-0 px-4" onClick={() => openSheet({ type: "addCustomer" })} data-testid="customers-add-button">
            <UserPlus className="h-4 w-4" /> Ekle
          </Button>
        }
      />
      <div className="relative px-5 pb-4">
        <Search className="pointer-events-none absolute left-9 top-1/2 h-4 w-4 -translate-y-[calc(50%+8px)] text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, telefon veya e-posta ara" className={cx(inputCls, "pl-10")} data-testid="customers-search-input" />
      </div>
      {list.length === 0 ? (
        <Empty icon={Users} title="Müşteri bulunamadı" text="Aramayı değiştirin veya yeni müşteri ekleyin." testId="customers-empty" />
      ) : (
        <div className="space-y-3 px-5">
          {list.map((c) => (
            <Card key={c.id} className="transition-colors hover:border-slate-300">
              <button className="flex min-h-[76px] w-full items-center gap-3 p-4 text-left" onClick={() => openSheet({ type: "customer", id: c.id })} data-testid={`customer-card-${c.id}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e8eef6] text-sm font-bold text-[#1f3a5f]">{initials(c.name)}</span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[15px] font-semibold text-slate-900">{c.name}</p>
                  <p className="truncate text-[13px] text-slate-500">{c.phone || c.email || "İletişim bilgisi yok"}</p>
                </div>
                <div className="shrink-0 text-right">
                  <BalanceList balance={c.balance} />
                  <Badge tone={isOpen(c) ? "warning" : "success"}>{isOpen(c) ? "Açık alacak" : "Bakiye yok"}</Badge>
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
