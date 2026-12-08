import { useRef, useState } from "react";
import { Camera, Check, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { useApp, num, round2, readImage } from "./store";
import { Button, Card, Note, Sheet, cx, inputCls } from "./ui";

const SAMPLE = [["Türk kahvesi", 4.5], ["Latte", 5.75], ["Demleme çay", 2.5], ["Simit", 3], ["Peynirli poğaça", 3.75], ["Fırın sütlaç", 6.5]];

export default function Ocr({ onClose }) {
  const { biz, addProducts, guard } = useApp();
  const [step, setStep] = useState("pick");
  const [photo, setPhoto] = useState(null);
  const [rows, setRows] = useState([]);
  const ref = useRef(null);

  const scan = (img) => {
    setPhoto(img);
    setStep("scan");
    setTimeout(() => {
      setRows(SAMPLE.map(([name, price]) => ({ name, price: String(price).replace(".", ","), on: true })));
      setStep("review");
    }, 1600);
  };
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) scan(await readImage(file));
  };
  const set = (i, patch) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const picked = rows.filter((r) => r.on && r.name.trim() && num(r.price) > 0);

  const add = guard("manager", () => {
    addProducts(picked.map((r) => ({ name: r.name.trim(), price: round2(num(r.price)), stock: 0 })));
    toast.success(`${picked.length} ürün kataloğa eklendi`);
    onClose();
  });

  const footer = step === "review" && (
    <Button className="h-[52px] w-full" disabled={!picked.length} onClick={add} data-testid="ocr-add-button">
      {picked.length} ürünü ekle
    </Button>
  );

  return (
    <Sheet title="Fotoğraftan ürün ekle" onClose={onClose} footer={footer} testId="ocr-sheet">
      <div className="space-y-4 px-5 py-5">
        {step === "pick" && (
          <>
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <Camera className="mx-auto h-9 w-9 text-[#1f3a5f]" />
              <p className="mt-3 font-semibold text-slate-900">Menü veya fiyat listesini tarayın</p>
              <p className="mt-1 text-sm text-slate-500">Fotoğraftaki ürün adları ve fiyatlar okunur; eklemeden önce düzeltebilirsiniz.</p>
            </div>
            <Button className="h-[52px] w-full" onClick={() => ref.current.click()} data-testid="ocr-pick-button">
              <Camera className="h-5 w-5" /> Fotoğraf çek / seç
            </Button>
            <Button variant="text" className="w-full" onClick={() => scan(null)} data-testid="ocr-sample-button">
              Örnek menü ile dene
            </Button>
            <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} data-testid="ocr-file-input" />
            <Note>Prototip: metin tanıma simüle edilir ve örnek bir menü sonucu döner.</Note>
          </>
        )}
        {step === "scan" && (
          <div className="flex flex-col items-center py-14 text-center" data-testid="ocr-scanning">
            {photo ? <img src={photo} alt="Taranan fotoğraf" className="h-40 rounded-xl border border-slate-200 object-contain" /> : <ScanLine className="h-16 w-16 animate-pulse text-[#1f3a5f]" />}
            <p className="mt-5 font-semibold text-slate-900">Taranıyor…</p>
            <p className="mt-1 text-sm text-slate-500">Ürün adları ve fiyatlar okunuyor</p>
          </div>
        )}
        {step === "review" && (
          <>
            <p className="text-[13px] text-slate-600">{rows.length} satır bulundu. Hatalı olanları düzeltin, istemediklerinizin işaretini kaldırın.</p>
            <Card className="divide-y divide-slate-100" data-testid="ocr-results">
              {rows.map((r, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2.5">
                  <button role="checkbox" aria-checked={r.on} aria-label="Seç" onClick={() => set(i, { on: !r.on })} data-testid={`ocr-check-${i}`} className="flex h-11 w-9 shrink-0 items-center justify-center">
                    <span className={cx("flex h-6 w-6 items-center justify-center rounded-md border-2", r.on ? "border-[#1f3a5f] bg-[#1f3a5f]" : "border-slate-300")}>{r.on && <Check className="h-4 w-4 text-white" strokeWidth={3} />}</span>
                  </button>
                  <input value={r.name} onChange={(e) => set(i, { name: e.target.value })} aria-label="Ürün adı" className={cx(inputCls, "h-11 min-w-0 flex-1 px-2.5")} data-testid={`ocr-name-${i}`} />
                  <input value={r.price} onChange={(e) => set(i, { price: e.target.value })} aria-label="Fiyat" inputMode="decimal" className={cx(inputCls, "tnum h-11 w-20 px-2.5 text-right")} data-testid={`ocr-price-${i}`} />
                </div>
              ))}
            </Card>
            <p className="text-xs text-slate-500">Fiyatlar {biz.setup.currency} olarak eklenir; stok 0 başlar.</p>
          </>
        )}
      </div>
    </Sheet>
  );
}
