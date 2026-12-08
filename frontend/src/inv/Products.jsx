import { useState } from "react";
import { Camera, ListPlus, Package, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { useApp, fmt, num, round2 } from "./store";
import { Badge, Button, Card, Empty, Field, Sheet, cx, inputCls } from "./ui";

export const StockBadge = ({ stock, low }) =>
  stock === 0 ? <Badge tone="warning">Stokta yok</Badge> : stock <= low ? <Badge tone="warning">Düşük stok · {stock}</Badge> : <Badge tone="success">Stok {stock}</Badge>;

export default function Products({ onClose, openSheet }) {
  const { biz } = useApp();
  const [q, setQ] = useState("");
  const cur = biz.setup.currency;
  const list = biz.products.filter((p) => p.name.toLocaleLowerCase("tr-TR").includes(q.toLocaleLowerCase("tr-TR")));

  const footer = (
    <Button className="h-[52px] w-full" onClick={() => openSheet({ type: "product" })} data-testid="products-add-button">
      <Plus className="h-5 w-5" /> Ürün ekle
    </Button>
  );

  return (
    <Sheet title="Ürün kataloğu" onClose={onClose} footer={footer} testId="products-sheet">
      <div className="space-y-4 px-5 py-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ürün ara" className={cx(inputCls, "pl-10")} data-testid="products-search-input" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="px-2 text-sm" onClick={() => openSheet({ type: "bulk" })} data-testid="products-bulk-button">
            <ListPlus className="h-4 w-4" /> Toplu ekle
          </Button>
          <Button variant="outline" className="px-2 text-sm" onClick={() => openSheet({ type: "ocr" })} data-testid="products-ocr-button">
            <Camera className="h-4 w-4" /> Fotoğraftan tara
          </Button>
        </div>
        <p className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-500" data-testid="products-count">{biz.products.length} ürün</p>
        {list.length === 0 ? (
          <div className="-mx-5">
            <Empty icon={Package} title="Ürün bulunamadı" text="Yeni ürün ekleyin veya örnek katalog kullanın." testId="products-empty" />
          </div>
        ) : (
          <Card className="divide-y divide-slate-100 overflow-hidden">
            {list.map((p) => (
              <button key={p.id} onClick={() => openSheet({ type: "product", id: p.id })} className="flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50" data-testid={`product-row-${p.id}`}>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[15px] font-semibold text-slate-900">{p.name}</p>
                  <p className="tnum text-[13px] text-slate-500">{fmt(p.price, cur)}</p>
                </div>
                <StockBadge stock={p.stock} low={biz.settings.reminders.lowStock} />
              </button>
            ))}
          </Card>
        )}
      </div>
    </Sheet>
  );
}

export function ProductForm({ id, onClose }) {
  const { biz, saveProduct, removeProduct, guard } = useApp();
  const ex = biz.products.find((p) => p.id === id);
  const [f, setF] = useState({ name: ex?.name || "", price: ex ? String(ex.price) : "", stock: ex ? String(ex.stock) : "" });
  const [error, setError] = useState("");

  const save = guard("manager", () => {
    if (!f.name.trim() || num(f.price) <= 0) {
      setError("Ürün adı ve sıfırdan büyük bir fiyat girin.");
      return;
    }
    saveProduct({ id, name: f.name.trim(), price: round2(num(f.price)), stock: Math.max(0, Math.round(num(f.stock))) });
    toast.success(ex ? "Ürün güncellendi" : "Ürün eklendi");
    onClose();
  });
  const remove = guard("manager", () => {
    removeProduct(id);
    toast.success("Ürün silindi");
    onClose();
  });

  const input = (k, label, mode, ph) => (
    <Field label={label} id={`product-${k}`}>
      <input id={`product-${k}`} data-testid={`product-${k}-input`} inputMode={mode} value={f[k]} placeholder={ph} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={inputCls} />
    </Field>
  );

  return (
    <Sheet
      title={ex ? "Ürünü düzenle" : "Yeni ürün"}
      onClose={onClose}
      testId="product-form-sheet"
      footer={
        <Button className="h-[52px] w-full" onClick={save} data-testid="product-save-button">
          Ürünü kaydet
        </Button>
      }
    >
      <div className="space-y-4 px-5 py-5">
        {input("name", "Ürün adı", "text", "Örn. Bal 450 g")}
        {input("price", `Satış fiyatı (${biz.setup.currency})`, "decimal", "0,00")}
        {input("stock", "Stok adedi", "numeric", "0")}
        {error && <p className="text-[13px] text-red-700" data-testid="product-error">{error}</p>}
        {ex && (
          <Button variant="danger" className="w-full" onClick={remove} data-testid="product-delete-button">
            Ürünü sil
          </Button>
        )}
      </div>
    </Sheet>
  );
}
