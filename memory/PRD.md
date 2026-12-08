# InvoiceBank (Fatura-Cari) — PRD

## Original problem statement
InvoiceBank (Fatura-Cari) — küçük esnaf ve satıcılar için fatura + cari hesap uygulaması. Mobil öncelikli, telefon ekranında çalışan, modern ve sade bir temel tasarım düzeni. Arayüz Türkçe. Ana renk lacivert #1f3a5f, açık gri arka plan, beyaz kartlar, ince kenarlıklar. Ekranlar: Tanıtım (3 adım: Faturalar, Cari takip, Ödemeler), Kayıt (Giriş yap | Kayıt ol; kayıt sonrası bir kez dil/ülke/eyalet/para birimi kurulumu), Ana Sayfa (işletme adı, karşılama, Yeni satış, en fazla 3 özet kart), Satışlar (müşteri, Carili/Peşin, toplam; para birimi sorulmaz), Faturalar (no, müşteri, durum, toplam; kaşe/imza/logo ayarı yok), Müşteriler (ad, iletişim, para birimine göre bakiye), Ayarlar (dil radyo, çıkış, PIN, kaşe/imza/logo), 5 sekmeli alt gezinme. React + Tailwind, telefon çerçevesinde tam prototip; örnek işletme "Örnek Ticaret", bugünkü satış CA$99,98, açık alacak CA$99,98, düşük stok 0.
User choice: tarayıcıda çalışan prototip (localStorage).

## Architecture
Frontend-only React prototype. State in `src/inv/store.js` (context + localStorage key `invoicebank_v1`). Screens in `src/inv/`. Phone frame on ≥520px, full screen on phones. No backend used.

## Personas
Small shop owners / sellers recording sales, tracking receivables on phone.

## Implemented (2026-12-08)
- Onboarding 3 steps, auth (login/register/demo), one-time setup, optional PIN lock
- Home stats, new sale sheet (customer, Peşin/Carili, product steppers, stock decrement, auto invoice)
- Sales / Invoices lists with filters, invoice detail (logo, stamp, signature), Tahsilat al
- Customers list/search/add, customer detail with balance & collect
- Settings: business info, language radio, logo/stamp/signature upload, PIN set/remove, logout
- Tested by testing agent (iteration_1); PIN-after-login bug fixed

## Backlog
- P1: Real translations for non-Turkish languages (selection is stored only)
- P1: Product/stock management screen
- P2: Real backend accounts, PDF/share invoice

## Next tasks
- Product management, invoice sharing
