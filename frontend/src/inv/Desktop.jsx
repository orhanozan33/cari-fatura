import { useState } from "react";
import { Download, FileText, LayoutDashboard, Monitor, Package, ShoppingBag, Smartphone, Users } from "lucide-react";
import { Toaster, toast } from "sonner";
import { useApp, fmt, fmtDate, getStats } from "./store";
import { Button, Note, Sheet, STATUS, TYPE, cx } from "./ui";
import { SALE_STATUS } from "./SaleDetail";

let installEvent = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
});
const install = () => {
  if (installEvent) installEvent.prompt();
  else toast.info("Tarayıcı menüsünden “Uygulamayı yükle / Ana ekrana ekle” seçeneğini kullanın.");
};

export function DesktopSheet({ onClose }) {
  const { setDesktop } = useApp();
  return (
    <Sheet title="Masaüstü panel" onClose={onClose} testId="desktop-sheet">
      <div className="space-y-4 px-5 py-5">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-8 text-center">
          <Monitor className="mx-auto h-10 w-10 text-[#1f3a5f]" />
          <p className="mt-3 font-semibold text-slate-900">Geniş ekranda yönetin</p>
          <p className="mt-1 text-sm text-slate-500">InvoiceBank bir PWA'dır: bilgisayarınıza uygulama olarak yükleyin, satış, fatura, müşteri ve ürünleri tablo görünümünde izleyin.</p>
        </div>
        <Button className="h-[52px] w-full" onClick={() => setDesktop(true)} data-testid="desktop-open-button">
          <Monitor className="h-5 w-5" /> Masaüstü paneli aç
        </Button>
        <Button variant="outline" className="w-full" onClick={install} data-testid="desktop-install-button">
          <Download className="h-4 w-4" /> Uygulamayı yükle
        </Button>
        <Note>Panel en iyi 1024 px ve üzeri ekranlarda görünür. Telefon görünümüne panelden geri dönebilirsiniz.</Note>
      </div>
    </Sheet>
  );
}

const NAV = [
  { id: "overview", label: "Genel bakış", icon: LayoutDashboard },
  { id: "sales", label: "Satışlar", icon: ShoppingBag },
  { id: "invoices", label: "Faturalar", icon: FileText },
  { id: "customers", label: "Müşteriler", icon: Users },
  { id: "products", label: "Ürünler", icon: Package },
];

const tables = (b) => {
  const cur = b.setup.currency;
  return {
    sales: { title: "Satışlar", cols: ["No", "Müşteri", "Tür", "Durum", "Tarih", "Toplam"], rows: b.sales.map((s) => [s.no, s.customerName, TYPE[s.type].label, SALE_STATUS[s.status].label, fmtDate(s.date), fmt(s.total, s.currency)]) },
    invoices: { title: "Faturalar", cols: ["No", "Müşteri", "Tür", "Durum", "Tarih", "Toplam"], rows: b.invoices.map((i) => [i.no, i.customerName, i.carili ? "Carili" : "Carisiz", STATUS[i.status].label, fmtDate(i.date), fmt(i.total, i.currency)]) },
    customers: { title: "Müşteriler", cols: ["Ad", "Telefon", "E-posta", "Bakiye"], rows: b.customers.map((c) => [c.name, c.phone || "—", c.email || "—", fmt(c.balance[cur] || 0, cur)]) },
    products: { title: "Ürünler", cols: ["Ürün", "Fiyat", "Stok"], rows: b.products.map((p) => [p.name, fmt(p.price, cur), p.stock]) },
  };
};

const Table = ({ t, limit }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white" data-testid={`desktop-table-${t.title}`}>
    <p className="border-b border-slate-200 px-5 py-3 text-[15px] font-bold text-slate-900">{t.title}</p>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
          <tr>{t.cols.map((c, i) => <th key={c} className={cx("px-5 py-2.5 font-semibold", i === t.cols.length - 1 && "text-right")}>{c}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {t.rows.slice(0, limit).map((r, i) => (
            <tr key={i} className="hover:bg-slate-50">
              {r.map((c, j) => <td key={j} className={cx("px-5 py-3 text-slate-700", j === 0 && "font-semibold text-slate-900", j === r.length - 1 && "tnum text-right font-semibold text-slate-900")}>{c}</td>)}
            </tr>
          ))}
          {!t.rows.length && <tr><td colSpan={t.cols.length} className="px-5 py-6 text-center text-slate-500">Kayıt yok</td></tr>}
        </tbody>
      </table>
    </div>
  </div>
);

export function DesktopPanel() {
  const { biz, user, role, setDesktop } = useApp();
  const [view, setView] = useState("overview");
  const s = getStats(biz);
  const cur = biz.setup.currency;
  const T = tables(biz);
  const stats = [["Bugünkü satış", fmt(s.todayTotal, cur)], ["Açık alacak", fmt(s.receivable, cur)], ["Bekleyen fatura", biz.invoices.filter((i) => i.status === "pending").length], ["Düşük stok", s.lowStock]];

  return (
    <div className="flex min-h-screen bg-[#f1f5f9]" data-testid="desktop-panel">
      <Toaster position="top-right" richColors />
      <aside className="flex w-60 shrink-0 flex-col bg-[#1f3a5f] p-4 text-white">
        <p className="px-2 text-lg font-bold">InvoiceBank</p>
        <p className="px-2 text-xs text-white/60">{user.business}</p>
        <nav className="mt-6 flex-1 space-y-1">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => setView(n.id)} data-testid={`desktop-nav-${n.id}`} className={cx("flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors", view === n.id ? "bg-white text-[#1f3a5f]" : "text-white/80 hover:bg-white/10")}>
              <n.icon className="h-[18px] w-[18px]" /> {n.label}
            </button>
          ))}
        </nav>
        <button onClick={() => setDesktop(false)} data-testid="desktop-back-button" className="flex h-11 items-center gap-3 rounded-xl border border-white/25 px-3 text-sm font-semibold hover:bg-white/10">
          <Smartphone className="h-[18px] w-[18px]" /> Telefon görünümü
        </button>
      </aside>
      <main className="min-w-0 flex-1 space-y-6 p-8">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-slate-900">{NAV.find((n) => n.id === view).label}</h1>
            <p className="text-sm text-slate-500">{user.name} · {role === "owner" ? "Sahip" : role === "manager" ? "Yönetici" : "Üye"}</p>
          </div>
          <Button variant="outline" onClick={install} data-testid="desktop-panel-install-button"><Download className="h-4 w-4" /> Uygulamayı yükle</Button>
        </div>
        {view === "overview" ? (
          <>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              {stats.map(([l, v]) => (
                <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5" data-testid={`desktop-stat-${l}`}>
                  <p className="text-[13px] font-medium text-slate-500">{l}</p>
                  <p className="tnum mt-2 text-[26px] font-bold leading-none text-slate-900">{v}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-6 xl:grid-cols-2">
              <Table t={{ ...T.sales, title: "Son satışlar" }} limit={6} />
              <Table t={{ ...T.invoices, title: "Son faturalar" }} limit={6} />
            </div>
          </>
        ) : (
          <Table t={T[view]} />
        )}
      </main>
    </div>
  );
}
