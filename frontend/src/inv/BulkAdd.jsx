import { useState } from "react";
import { toast } from "sonner";
import { useApp, fmt, num, round2, SAMPLE_CATALOGS } from "./store";
import { Button, Card, Chips, Sheet, cx, inputCls } from "./ui";

const parse = (text) =>
  text
    .split("\n")
    .map((l) => l.split(/[;\t]/).map((x) => x.trim()))
    .filter((p) => p[0] && num(p[1]) > 0)
    .map((p) => ({ name: p[0], price: round2(num(p[1])), stock: Math.max(0, Math.round(num(p[2] || 0))) }));

export default function BulkAdd({ onClose }) {
  const { biz, addProducts, guard } = useApp();
  const [tab, setTab] = useState("paste");
  const [text, setText] = useState("");
  const cur = biz.setup.currency;
  const rows = parse(text);

  const add = guard("manager", (list, label) => {
    addProducts(list);
    toast.success(`${list.length} ürün eklendi${label ? ` · ${label}` : ""}`);
    onClose();
  });

  const footer = tab === "paste" && (
    <Button className="h-[52px] w-full" disabled={!rows.length} onClick={() => add(rows)} data-testid="bulk-add-save-button">
      {rows.length ? `${rows.length} ürünü ekle` : "Ürünleri ekle"}
    </Button>
  );

  return (
    <Sheet title="Toplu ürün ekle" onClose={onClose} footer={footer} testId="bulk-add-sheet">
      <div className="pt-5">
        <Chips testId="bulk-tab" value={tab} onChange={setTab} options={[{ value: "paste", label: "Liste yapıştır" }, { value: "samples", label: "Örnek kataloglar" }]} />
        {tab === "paste" ? (
          <div className="space-y-3 px-5 pb-5">
            <p className="text-[13px] leading-relaxed text-slate-600">Her satıra bir ürün yazın: <b>Ad; Fiyat; Stok</b></p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} placeholder={"Bal 450 g; 12,50; 20\nPekmez 700 g; 9,75; 15\nNar ekşisi; 6; 30"} className={cx(inputCls, "h-auto py-3 leading-relaxed")} data-testid="bulk-add-textarea" />
            {rows.length > 0 && (
              <Card className="divide-y divide-slate-100" data-testid="bulk-add-preview">
                {rows.map((r, i) => (
                  <div key={i} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
                    <span className="truncate text-slate-800">{r.name}</span>
                    <span className="tnum shrink-0 text-slate-500">{fmt(r.price, cur)} · Stok {r.stock}</span>
                  </div>
                ))}
              </Card>
            )}
          </div>
        ) : (
          <div className="space-y-3 px-5 pb-5">
            {SAMPLE_CATALOGS.map((c) => (
              <Card key={c.id} className="p-4" data-testid={`sample-catalog-${c.id}`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.items.length} ürün</p>
                  </div>
                  <Button variant="outline" className="h-11 min-h-0 px-4 text-sm" onClick={() => add(c.items.map(([name, price, stock]) => ({ name, price, stock })), c.name)} data-testid={`sample-catalog-add-${c.id}`}>
                    Kataloğu ekle
                  </Button>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-500">{c.items.map((i) => i[0]).join(", ")}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Sheet>
  );
}
