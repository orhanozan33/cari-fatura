import { BarChart3, Bell, BellRing, Calculator, Camera, CreditCard, Crown, ListPlus, MessageCircle, Monitor, Package, Percent, Repeat, UsersRound, Vault } from "lucide-react";
import { Row, Section, Sheet } from "./ui";

export const FEATURES = [
  { title: "Satış ve tahsilat", items: [
    { type: "payments", icon: CreditCard, label: "Ödeme al", sub: "Kart, Tap to Pay, ödeme linki, nakit" },
    { type: "cashClose", icon: Vault, label: "Günlük kasa özeti", sub: "Gün sonu nakit, kart ve link tahsilatları" },
    { type: "recurring", icon: Repeat, label: "Tekrarlayan faturalar", sub: "Aylık / haftalık otomatik fatura" },
  ] },
  { title: "Ürünler", items: [
    { type: "products", icon: Package, label: "Ürün kataloğu", sub: "Fiyat ve stok yönetimi" },
    { type: "bulk", icon: ListPlus, label: "Toplu ürün ekle", sub: "Liste yapıştır veya örnek katalog seç" },
    { type: "ocr", icon: Camera, label: "Fotoğraftan ürün ekle", sub: "Menü / fiyat listesini tara, düzelt, ekle" },
  ] },
  { title: "Raporlar", items: [
    { type: "reports", icon: BarChart3, label: "Satış raporları", sub: "Dönem, ürün ve ödeme dağılımı" },
    { type: "accountant", icon: Calculator, label: "Muhasebeci dönem raporu", sub: "Tarih aralığı, PDF + CSV, toplu gönderim" },
  ] },
  { title: "Bildirim ve iletişim", items: [
    { type: "notifications", icon: Bell, label: "Bildirim merkezi", sub: "Ödeme, stok ve fatura bildirimleri" },
    { type: "reminders", icon: BellRing, label: "Hatırlatmalar", sub: "Stok ve ödeme hatırlatma kuralları" },
    { type: "whatsapp", icon: MessageCircle, label: "WhatsApp", sub: "Fatura, ekstre ve hatırlatma şablonları" },
  ] },
  { title: "İşletme", items: [
    { type: "tax", icon: Percent, label: "Vergi ayarları", sub: "Ülke / eyalete göre otomatik öneri" },
    { type: "team", icon: UsersRound, label: "Ekip ve roller", sub: "Sahip, Yönetici, Üye" },
    { type: "plan", icon: Crown, label: "Abonelik", sub: "Plan ve ücretsiz kota" },
    { type: "desktop", icon: Monitor, label: "Masaüstü panel", sub: "PWA olarak yükle, geniş ekranda kullan" },
  ] },
];

export default function More({ onClose, openSheet }) {
  return (
    <Sheet title="Tüm özellikler" onClose={onClose} testId="more-sheet">
      <div className="pt-5">
        {FEATURES.map((g) => (
          <Section key={g.title} title={g.title}>
            {g.items.map((it) => (
              <Row key={it.type} icon={it.icon} label={it.label} sub={it.sub} onClick={() => openSheet({ type: it.type })} testId={`more-${it.type}`} />
            ))}
          </Section>
        ))}
      </div>
    </Sheet>
  );
}
