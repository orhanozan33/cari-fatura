import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { toast } from "sonner";
import { useApp, ROLES } from "./store";
import { Badge, Button, Card, Field, Select, Sheet, cx, initials, inputCls } from "./ui";

const MATRIX = [
  ["Kayıtları görüntüleme", 1, 1, 1],
  ["Satış oluşturma", 1, 1, 1],
  ["Ödeme alma, iptal, geri alma", 1, 1, 0],
  ["Ürün, müşteri, tekrarlayan fatura", 1, 1, 0],
  ["Rapor dışa aktarma ve gönderim", 1, 1, 0],
  ["Vergi, abonelik, şablon, fatura görünümü", 1, 0, 0],
  ["Ekip ve rol yönetimi", 1, 0, 0],
];
const roleOptions = ["manager", "member"].map((r) => ({ value: r, label: ROLES[r].label }));

export default function Team({ onClose }) {
  const { biz, user, role, setActingRole, addMember, setMemberRole, removeMember, guard } = useApp();
  const [f, setF] = useState({ name: "", email: "", role: "member" });

  const invite = guard("owner", () => {
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) return toast.error("Ad ve geçerli bir e-posta yazın.");
    addMember({ name: f.name.trim(), email: f.email.trim(), role: f.role });
    toast.success(`${f.name.trim()} davet edildi`);
    setF({ name: "", email: "", role: "member" });
  });

  return (
    <Sheet title="Ekip ve roller" onClose={onClose} testId="team-sheet">
      <div className="space-y-5 px-5 py-5">
        <Card className="p-4" data-testid="team-acting-role">
          <p className="text-[15px] font-semibold text-slate-900">Rol önizleme</p>
          <p className="text-xs text-slate-500">Uygulamayı seçtiğiniz rolün yetkileriyle deneyin.</p>
          <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup">
            {Object.entries(ROLES).map(([k, r]) => (
              <button key={k} role="radio" aria-checked={role === k} onClick={() => { setActingRole(k); toast.success(`Rol: ${r.label}`); }} data-testid={`team-acting-${k}`} className={cx("min-h-[48px] rounded-xl border text-sm font-semibold transition-colors", role === k ? "border-[#1f3a5f] bg-[#1f3a5f] text-white" : "border-slate-200 bg-white text-slate-700")}>
                {r.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[13px] text-slate-600" data-testid="team-acting-desc">{ROLES[role].label}: {ROLES[role].desc}</p>
        </Card>

        <Card className="divide-y divide-slate-100" data-testid="team-members">
          <div className="flex min-h-[64px] items-center gap-3 px-4 py-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8eef6] text-sm font-bold text-[#1f3a5f]">{initials(user.name)}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <Badge tone="primary">Sahip</Badge>
          </div>
          {biz.team.map((m) => (
            <div key={m.id} className="px-4 py-3" data-testid={`team-member-${m.id}`}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">{initials(m.name)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-slate-900">{m.name}</p>
                  <p className="truncate text-xs text-slate-500">{m.email}</p>
                </div>
                <Badge tone="neutral">{ROLES[m.role].label}</Badge>
              </div>
              <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
                <Select id={`team-role-${m.id}`} value={m.role} onChange={guard("owner", (v) => setMemberRole(m.id, v))} options={roleOptions} />
                <Button variant="danger" className="px-3 text-sm" onClick={guard("owner", () => removeMember(m.id))} data-testid={`team-remove-${m.id}`}>Çıkar</Button>
              </div>
            </div>
          ))}
        </Card>

        <Card className="space-y-3 p-4" data-testid="team-invite">
          <p className="text-[15px] font-semibold text-slate-900">Ekip üyesi davet et</p>
          <Field label="Ad soyad" id="team-invite-name">
            <input id="team-invite-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls} data-testid="team-invite-name-input" />
          </Field>
          <Field label="E-posta" id="team-invite-email">
            <input id="team-invite-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={inputCls} data-testid="team-invite-email-input" />
          </Field>
          <Field label="Rol" id="team-invite-role">
            <Select id="team-invite-role" value={f.role} onChange={(v) => setF({ ...f, role: v })} options={roleOptions} />
          </Field>
          <Button className="w-full" onClick={invite} data-testid="team-invite-button">Davet gönder</Button>
        </Card>

        <Card className="overflow-hidden" data-testid="team-matrix">
          <div className="grid grid-cols-[1fr_52px_52px_52px] items-center bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-600">
            <span>Yetki</span>
            {Object.values(ROLES).map((r) => <span key={r.label} className="text-center">{r.label}</span>)}
          </div>
          {MATRIX.map(([label, ...v]) => (
            <div key={label} className="grid grid-cols-[1fr_52px_52px_52px] items-center border-t border-slate-100 px-3 py-2.5 text-[13px] text-slate-700">
              <span>{label}</span>
              {v.map((ok, i) => (
                <span key={i} className="flex justify-center" aria-label={ok ? "Var" : "Yok"}>{ok ? <Check className="h-4 w-4 text-[#166534]" /> : <Minus className="h-4 w-4 text-slate-300" />}</span>
              ))}
            </div>
          ))}
        </Card>
      </div>
    </Sheet>
  );
}
