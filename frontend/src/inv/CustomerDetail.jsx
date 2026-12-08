import { Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt } from "./store";
import { Badge, Button, Card, Sheet, initials } from "./ui";
import { BalanceList } from "./Customers";
import { InvoiceCard } from "./Invoices";

const Contact = ({ icon: Icon, href, value, testId }) => (
  <a href={href} className="flex min-h-[56px] items-center gap-3 px-4 text-[15px] text-slate-800 hover:bg-slate-50" data-testid={testId}>
    <Icon className="h-5 w-5 text-[#1f3a5f]" />
    <span className="truncate">{value}</span>
  </a>
);

export default function CustomerDetail({ id, onClose, openSheet }) {
  const { biz, collectCustomer } = useApp();
  const c = biz.customers.find((x) => x.id === id);
  const invoices = biz.invoices.filter((i) => i.customerId === id);
  const cur = biz.setup.currency;
  const open = c.balance[cur] || 0;

  const collect = () => {
    collectCustomer(id);
    toast.success(`${fmt(open, cur)} tahsil edildi, cari kapandı`);
  };

  const footer = open > 0 && (
    <Button className="h-[52px] w-full" onClick={collect} data-testid="customer-collect-button">
      Tahsilat al · {fmt(open, cur)}
    </Button>
  );

  return (
    <Sheet title="Cari hesap" onClose={onClose} footer={footer} testId="customer-detail-sheet">
      <div className="space-y-5 px-5 py-5">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e8eef6] text-lg font-bold text-[#1f3a5f]">{initials(c.name)}</span>
          <h3 className="text-[22px] font-bold leading-tight text-slate-900" data-testid="customer-detail-name">
            {c.name}
          </h3>
        </div>
        <Card className="p-4" data-testid="customer-detail-balance">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500">Bakiye</span>
            <Badge tone={open > 0 ? "warning" : "success"}>{open > 0 ? "Açık alacak" : "Bakiye yok"}</Badge>
          </div>
          <div className="mt-2">
            <BalanceList balance={c.balance} size="lg" />
          </div>
        </Card>
        {(c.phone || c.email) && (
          <Card className="divide-y divide-slate-100 overflow-hidden">
            {c.phone && <Contact icon={Phone} href={`tel:${c.phone.replace(/\s/g, "")}`} value={c.phone} testId="customer-detail-phone" />}
            {c.email && <Contact icon={Mail} href={`mailto:${c.email}`} value={c.email} testId="customer-detail-email" />}
          </Card>
        )}
        <div>
          <h4 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Faturalar ({invoices.length})</h4>
          {invoices.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500">Bu müşteriye henüz fatura kesilmedi.</p>
          ) : (
            <div className="space-y-3">
              {invoices.map((inv) => (
                <InvoiceCard key={inv.id} inv={inv} onOpen={() => openSheet({ type: "invoice", id: inv.id, back: { type: "customer", id } })} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}
