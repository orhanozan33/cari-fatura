import { useState } from "react";
import { toast } from "sonner";
import { useApp } from "./store";
import { Button, Field, Note, Sheet, inputCls } from "./ui";

const FIELDS = [
  ["name", "Şirket adı", "text", "Örn. Örnek Ticaret"],
  ["phone", "Telefon", "tel", "+1 416 555 0100"],
  ["address", "Adres", "text", "Sokak, şehir, posta kodu"],
  ["email", "E-posta", "email", "info@sirket.com"],
  ["taxNo", "Vergi numarası", "text", "Vergi / kayıt numarası"],
];

export default function BusinessInfo({ onClose }) {
  const { biz, user, saveBusiness, guard } = useApp();
  const [f, setF] = useState({ name: user.business, ...biz.settings.business });
  const [error, setError] = useState("");

  const save = guard("owner", () => {
    if (!f.name.trim()) return setError("Şirket adını yazın.");
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) return setError("Geçerli bir e-posta yazın.");
    saveBusiness(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])));
    toast.success("İşletme bilgileri kaydedildi");
    onClose();
  });

  return (
    <Sheet title="İşletme bilgileri" onClose={onClose} testId="business-sheet" footer={<Button className="h-[52px] w-full" onClick={save} data-testid="business-save-button">Kaydet</Button>}>
      <div className="space-y-4 px-5 py-5">
        <Note>Bu bilgiler logo ile birlikte her faturanın ve PDF'in üst başlığında görünür.</Note>
        {FIELDS.map(([k, label, type, ph]) => (
          <Field key={k} label={label} id={`business-${k}`}>
            <input id={`business-${k}`} type={type} value={f[k]} placeholder={ph} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={inputCls} data-testid={`business-${k}-input`} />
          </Field>
        ))}
        {error && <p className="text-[13px] text-red-700" data-testid="business-error">{error}</p>}
      </div>
    </Sheet>
  );
}
