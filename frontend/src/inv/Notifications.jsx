import { useState } from "react";
import { Bell, BellRing, Clock, Package, Repeat, Send, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmtDate, num } from "./store";
import { Badge, Button, Card, Empty, Field, Row, Sheet, Toggle, cx, inputCls } from "./ui";

const ICONS = { payment: Wallet, stock: Package, overdue: Clock, recurring: Repeat, send: Send };

export default function Notifications({ onClose, openSheet }) {
  const { biz, markAllRead } = useApp();
  const unread = biz.notifications.filter((n) => !n.read).length;

  return (
    <Sheet
      title="Bildirim merkezi"
      onClose={onClose}
      testId="notifications-sheet"
      footer={unread > 0 && <Button variant="outline" className="w-full" onClick={markAllRead} data-testid="notifications-read-all-button">Tümünü okundu say ({unread})</Button>}
    >
      <div className="space-y-4 py-5">
        <Card className="mx-5 overflow-hidden">
          <Row icon={BellRing} label="Hatırlatma ayarları" sub="Stok ve ödeme hatırlatmaları" onClick={() => openSheet({ type: "reminders" })} testId="notifications-reminders-button" />
        </Card>
        {biz.notifications.length === 0 ? (
          <Empty icon={Bell} title="Bildirim yok" text="Ödeme, stok ve fatura olayları burada görünür." testId="notifications-empty" />
        ) : (
          <Card className="mx-5 divide-y divide-slate-100 overflow-hidden" data-testid="notifications-list">
            {biz.notifications.map((n) => {
              const Icon = ICONS[n.kind] || Bell;
              return (
                <button key={n.id} disabled={!n.invoiceId} onClick={() => openSheet({ type: "invoice", id: n.invoiceId })} className={cx("flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left", !n.read && "bg-[#f4f7fb]")} data-testid={`notification-${n.id}`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8eef6] text-[#1f3a5f]"><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-slate-900">{n.title}</span>
                    <span className="block truncate text-[13px] text-slate-600">{n.text}</span>
                    <span className="block text-xs text-slate-400">{fmtDate(n.date)}</span>
                  </span>
                  {!n.read && <Badge tone="primary">Yeni</Badge>}
                </button>
              );
            })}
          </Card>
        )}
      </div>
    </Sheet>
  );
}

export function Reminders({ onClose }) {
  const { biz, updateSettings, checkReminders, guard } = useApp();
  const [r, setR] = useState({ ...biz.settings.reminders });

  const save = guard("owner", () => {
    updateSettings((s) => { s.reminders = { ...r, lowStock: Math.max(0, Math.round(num(r.lowStock))), paymentDays: Math.max(0, Math.round(num(r.paymentDays))) }; });
    toast.success("Hatırlatma ayarları kaydedildi");
    onClose();
  });
  const check = () => {
    const n = checkReminders();
    toast.success(n ? `${n} hatırlatma bildirim merkezine eklendi` : "Hatırlatılacak kayıt yok");
  };
  const block = (key, label, desc, numKey, numLabel) => (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <p className="text-[15px] font-semibold text-slate-900">{label}</p>
          <p className="text-xs text-slate-500">{desc}</p>
        </div>
        <Toggle checked={r[key]} onChange={(v) => setR({ ...r, [key]: v })} testId={`reminders-${key}-toggle`} label={label} />
      </div>
      <div className="mt-3">
        <Field label={numLabel} id={`reminders-${numKey}`}>
          <input id={`reminders-${numKey}`} inputMode="numeric" value={r[numKey]} onChange={(e) => setR({ ...r, [numKey]: e.target.value })} className={inputCls} data-testid={`reminders-${numKey}-input`} />
        </Field>
      </div>
    </Card>
  );

  return (
    <Sheet title="Hatırlatmalar" onClose={onClose} testId="reminders-sheet" footer={<Button className="h-[52px] w-full" onClick={save} data-testid="reminders-save-button">Kaydet</Button>}>
      <div className="space-y-4 px-5 py-5">
        {block("stock", "Stok hatırlatması", "Stok eşiğin altına düşünce bildirim gelir", "lowStock", "Düşük stok eşiği (adet)")}
        {block("payment", "Ödeme hatırlatması", "Bekleyen faturalar için bildirim gelir", "paymentDays", "Kaç gün sonra hatırlatılsın")}
        <Button variant="outline" className="w-full" onClick={check} data-testid="reminders-check-button">Şimdi kontrol et</Button>
      </div>
    </Sheet>
  );
}
