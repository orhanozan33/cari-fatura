import { useRef, useState } from "react";
import { FileDown, Mail, MessageCircle, Stamp } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, fmtDate, COUNTRIES, METHODS } from "./store";
import { downloadPdf, fill, openWhatsApp } from "./pdf";
import { Badge, Button, Card, Row, Section, Sheet, STATUS, Toggle } from "./ui";

const Mark = ({ src, label }) => (
  <div className="text-center">
    <div className="flex h-16 items-end justify-center">
      <img src={src} alt={label} className="max-h-16 max-w-[110px] object-contain" />
    </div>
    <p className="mt-1 border-t border-slate-200 pt-1 text-[11px] text-slate-500">{label}</p>
  </div>
);

export default function InvoiceDetail({ id, onClose, openSheet }) {
  const { biz, user, markInvoiceUnpaid, toggleInvoiceMarks, logSend, guard } = useApp();
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const inv = biz.invoices.find((x) => x.id === id);
  const cust = biz.customers.find((c) => c.id === inv.customerId);
  const country = COUNTRIES.find((c) => c.code === biz.setup.country);
  const { logo, stamp, signature } = biz.settings;
  const hasMarks = !!(stamp || signature);
  const showMarks = hasMarks && !inv.hideMarks;

  const pdf = async () => {
    setBusy(true);
    try {
      await downloadPdf(ref.current, `${inv.no}.pdf`);
      toast.success(`${inv.no}.pdf indirildi`);
    } catch {
      toast.error("PDF oluşturulamadı");
    }
    setBusy(false);
  };
  const email = () => {
    if (!cust?.email) return toast.error("Müşterinin kayıtlı e-posta adresi yok.");
    logSend(`Fatura e-postası · ${inv.no}`, `${cust.email} adresine PDF eki ile gönderildi`);
    toast.success(`${inv.no} PDF'i ${cust.email} adresine gönderildi (simülasyon)`);
  };
  const whatsapp = () => {
    openWhatsApp(cust?.phone, fill(biz.settings.templates.invoice, { musteri: inv.customerName, isletme: user.business, no: inv.no, tutar: fmt(inv.total, inv.currency) }));
    logSend(`WhatsApp · ${inv.no}`, `${inv.customerName} için fatura mesajı açıldı`);
  };
  const unpay = guard("manager", () => {
    markInvoiceUnpaid(id);
    toast.success(`${inv.no} ödenmedi olarak geri alındı`);
  });

  const footer =
    inv.status === "pending" ? (
      <Button className="h-[52px] w-full" onClick={() => openSheet({ type: "collect", invoiceId: id })} data-testid="invoice-mark-paid-button">
        Ödeme al · {fmt(inv.total, inv.currency)}
      </Button>
    ) : inv.status === "paid" ? (
      <Button variant="outline" className="w-full" onClick={unpay} data-testid="invoice-mark-unpaid-button">
        Ödenmedi olarak geri al
      </Button>
    ) : null;

  return (
    <Sheet title={inv.no} onClose={onClose} footer={footer} testId="invoice-detail-sheet">
      <div className="px-5 py-5">
        <div ref={ref} className="rounded-2xl bg-white" data-testid="invoice-document">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {logo && <img src={logo} alt="Logo" className="h-11 w-11 rounded-lg object-contain" />}
                <div>
                  <p className="text-[15px] font-bold text-slate-900">{user.business}</p>
                  <p className="text-xs text-slate-500">
                    {biz.setup.region}, {country?.name}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge tone={STATUS[inv.status].tone} data-testid="invoice-detail-status">
                  {STATUS[inv.status].label}
                </Badge>
                <Badge tone={inv.carili ? "primary" : "neutral"} data-testid="invoice-detail-type">{inv.carili ? "Carili" : "Carisiz"}</Badge>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-[13px]">
              <div>
                <p className="text-slate-500">Fatura no</p>
                <p className="font-semibold text-slate-900">{inv.no}</p>
              </div>
              <div>
                <p className="text-slate-500">Tarih</p>
                <p className="font-semibold text-slate-900">{fmtDate(inv.date)}</p>
              </div>
              <div>
                <p className="text-slate-500">Müşteri</p>
                <p className="font-semibold text-slate-900">{inv.customerName}</p>
              </div>
              {inv.paidVia && (
                <div>
                  <p className="text-slate-500">Ödeme</p>
                  <p className="font-semibold text-slate-900">{METHODS[inv.paidVia]}</p>
                </div>
              )}
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {inv.items.map((it, i) => (
                <div key={i} className="flex justify-between gap-3 py-2.5 text-sm">
                  <span className="text-slate-700">
                    {it.name} <span className="text-slate-400">× {it.qty}</span>
                  </span>
                  <span className="tnum shrink-0 font-medium text-slate-900">{fmt(it.price * it.qty, inv.currency)}</span>
                </div>
              ))}
            </div>
            {inv.tax > 0 && (
              <div className="space-y-1 border-t border-slate-100 py-2 text-sm text-slate-600" data-testid="invoice-detail-tax">
                <div className="flex justify-between"><span>Ara toplam</span><span className="tnum">{fmt(inv.subtotal, inv.currency)}</span></div>
                <div className="flex justify-between"><span>{inv.taxName}</span><span className="tnum">{fmt(inv.tax, inv.currency)}</span></div>
              </div>
            )}
            <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-slate-300 pt-3">
              <span className="font-semibold text-slate-700">Toplam</span>
              <span className="tnum text-[22px] font-bold text-slate-900" data-testid="invoice-detail-total">
                {fmt(inv.total, inv.currency)}
              </span>
            </div>
            {showMarks && (
              <div className="mt-6 flex justify-end gap-6" data-testid="invoice-marks">
                {stamp && <Mark src={stamp} label="Kaşe" />}
                {signature && <Mark src={signature} label="İmza" />}
              </div>
            )}
          </Card>
        </div>
      </div>
      <Section title="Kaşe ve imza" testId="invoice-marks-section">
        <div className="flex min-h-[60px] items-center gap-3 px-4">
          <Stamp className="h-5 w-5 shrink-0 text-[#1f3a5f]" />
          <span className="flex-1 text-[14px] text-slate-700">{hasMarks ? "Bu faturada ve PDF'inde göster" : "Ayarlar › Fatura görünümü'nden kaşe veya imza yükleyin."}</span>
          {hasMarks && <Toggle checked={showMarks} onChange={() => toggleInvoiceMarks(id)} testId="invoice-marks-toggle" label="Kaşe ve imza" />}
        </div>
      </Section>
      <Section title="Paylaş" testId="invoice-share">
        <Row icon={FileDown} label={busy ? "PDF hazırlanıyor…" : "PDF indir"} onClick={pdf} testId="invoice-pdf-button" />
        <Row icon={Mail} label="E-posta ile gönder" sub={cust?.email || "E-posta adresi yok"} onClick={email} testId="invoice-email-button" />
        <Row icon={MessageCircle} label="WhatsApp ile gönder" sub={cust?.phone || "Kişiyi WhatsApp'ta seçersiniz"} onClick={whatsapp} testId="invoice-whatsapp-button" />
      </Section>
    </Sheet>
  );
}
