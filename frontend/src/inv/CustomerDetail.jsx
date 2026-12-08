import { useRef } from "react";
import { BellRing, FileDown, Mail, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, fmtDate, LEDGER } from "./store";
import { downloadPdf, fill, openWhatsApp } from "./pdf";
import { Badge, Button, Card, Row, Sheet, initials } from "./ui";
import { BalanceList } from "./Customers";
import { InvoiceCard } from "./Invoices";

const Contact = ({ icon: Icon, href, value, testId }) => (
  <a href={href} className="flex min-h-[56px] items-center gap-3 px-4 text-[15px] text-slate-800 hover:bg-slate-50" data-testid={testId}>
    <Icon className="h-5 w-5 text-[#1f3a5f]" />
    <span className="truncate">{value}</span>
  </a>
);

const H = ({ children }) => <h4 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">{children}</h4>;

export default function CustomerDetail({ id, onClose, openSheet }) {
  const { biz, user, logSend } = useApp();
  const ref = useRef(null);
  const c = biz.customers.find((x) => x.id === id);
  const invoices = biz.invoices.filter((i) => i.customerId === id);
  const ledger = biz.ledger.filter((l) => l.customerId === id);
  const cur = biz.setup.currency;
  const open = c.balance[cur] || 0;
  const oldest = [...invoices].reverse().find((i) => i.status === "pending");
  const vars = { musteri: c.name, isletme: user.business, tutar: fmt(open, cur), no: oldest?.no || "" };

  const send = (key, label) => {
    openWhatsApp(c.phone, fill(biz.settings.templates[key], vars));
    logSend(`WhatsApp · ${label}`, `${c.name} için mesaj açıldı`);
  };
  const pdf = async () => {
    await downloadPdf(ref.current, `ekstre-${c.name}.pdf`);
    toast.success("Ekstre PDF indirildi");
  };

  const footer = open > 0 && (
    <Button className="h-[52px] w-full" onClick={() => openSheet({ type: "collect", customerId: id })} data-testid="customer-collect-button">
      {`Tahsilat al · ${fmt(open, cur)}`}
    </Button>
  );

  return (
    <Sheet title="Cari hesap" onClose={onClose} footer={footer} testId="customer-detail-sheet">
      <div className="space-y-5 px-5 py-5">
        <div ref={ref} className="space-y-5 bg-[#f8fafc]">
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
          <div data-testid="customer-ledger">
            <H>Cari hesap defteri ({ledger.length})</H>
            {ledger.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500">Henüz cari hareket yok.</p>
            ) : (
              <Card className="divide-y divide-slate-100">
                {ledger.map((l) => (
                  <div key={l.id} className="flex min-h-[60px] items-center gap-3 px-4 py-2" data-testid={`ledger-row-${l.id}`}>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold text-slate-900">{LEDGER[l.kind]} <span className="font-medium text-slate-500">· {l.ref}</span></p>
                      <p className="text-xs text-slate-500">{fmtDate(l.date)}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="tnum text-[15px] font-bold text-slate-900">{l.amount > 0 ? "+" : ""}{fmt(l.amount, cur)}</p>
                      <p className="text-[11px] font-semibold text-slate-500">{l.amount > 0 ? "Borç" : "Alacak"}</p>
                    </div>
                  </div>
                ))}
              </Card>
            )}
          </div>
        </div>
        <Card className="divide-y divide-slate-100 overflow-hidden">
          <Row icon={MessageCircle} label="Ekstreyi WhatsApp ile gönder" onClick={() => send("statement", "Ekstre")} testId="customer-statement-whatsapp-button" />
          {open > 0 && <Row icon={BellRing} label="Ödeme hatırlat" sub="WhatsApp hatırlatma şablonu" onClick={() => send("reminder", "Hatırlatma")} testId="customer-reminder-button" />}
          <Row icon={FileDown} label="Ekstre PDF indir" onClick={pdf} testId="customer-statement-pdf-button" />
        </Card>
        {(c.phone || c.email) && (
          <Card className="divide-y divide-slate-100 overflow-hidden">
            {c.phone && <Contact icon={Phone} href={`tel:${c.phone.replace(/\s/g, "")}`} value={c.phone} testId="customer-detail-phone" />}
            {c.email && <Contact icon={Mail} href={`mailto:${c.email}`} value={c.email} testId="customer-detail-email" />}
          </Card>
        )}
        <div>
          <H>Faturalar ({invoices.length})</H>
          {invoices.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500">Bu müşteriye henüz fatura kesilmedi.</p>
          ) : (
            <div className="space-y-3">
              {invoices.map((inv) => (
                <InvoiceCard key={inv.id} inv={inv} onOpen={() => openSheet({ type: "invoice", id: inv.id })} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}
