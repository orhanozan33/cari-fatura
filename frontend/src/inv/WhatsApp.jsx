import { useState } from "react";
import { toast } from "sonner";
import { useApp, fmt } from "./store";
import { fill } from "./pdf";
import { Button, Card, Note, Sheet, cx, inputCls } from "./ui";

const KINDS = [
  { key: "invoice", label: "Fatura gönderimi", where: "Fatura detayı › WhatsApp ile gönder" },
  { key: "statement", label: "Ekstre gönderimi", where: "Cari hesap › Ekstreyi WhatsApp ile gönder" },
  { key: "reminder", label: "Ödeme hatırlatma", where: "Cari hesap › Ödeme hatırlat" },
];

export default function WhatsApp({ onClose }) {
  const { biz, user, updateSettings, guard } = useApp();
  const [t, setT] = useState({ ...biz.settings.templates });
  const sample = { musteri: "Ayşe Yılmaz", isletme: user.business, no: "INV-0004", tutar: fmt(99.98, biz.setup.currency) };

  const save = guard("owner", () => {
    updateSettings((s) => { s.templates = t; });
    toast.success("WhatsApp şablonları kaydedildi");
    onClose();
  });

  return (
    <Sheet title="WhatsApp şablonları" onClose={onClose} testId="whatsapp-sheet" footer={<Button className="h-[52px] w-full" onClick={save} data-testid="whatsapp-save-button">Şablonları kaydet</Button>}>
      <div className="space-y-4 px-5 py-5">
        <Note>Kullanılabilir alanlar: {"{musteri}"}, {"{isletme}"}, {"{no}"}, {"{tutar}"}. Gönderimde WhatsApp, hazır mesajla açılır.</Note>
        {KINDS.map((k) => (
          <Card key={k.key} className="p-4">
            <p className="text-[15px] font-semibold text-slate-900">{k.label}</p>
            <p className="text-xs text-slate-500">{k.where}</p>
            <textarea rows={3} value={t[k.key]} onChange={(e) => setT({ ...t, [k.key]: e.target.value })} className={cx(inputCls, "mt-3 h-auto py-2.5 leading-relaxed")} data-testid={`whatsapp-template-${k.key}`} />
            <p className="mt-2 rounded-xl rounded-tl-sm bg-[#f0fdf4] p-3 text-[13px] leading-relaxed text-slate-800" data-testid={`whatsapp-preview-${k.key}`}>{fill(t[k.key], sample)}</p>
          </Card>
        ))}
      </div>
    </Sheet>
  );
}
