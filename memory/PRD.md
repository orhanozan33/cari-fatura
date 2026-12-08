# InvoiceBank (Fatura-Cari) — PRD

## Original problem statement
InvoiceBank (Fatura-Cari) — küçük esnaf ve satıcılar için fatura + cari hesap uygulaması. Mobil öncelikli, telefon çerçevesinde çalışan, Türkçe, sade prototip. Ana renk lacivert #1f3a5f, açık gri arka plan, beyaz kartlar. 5 sekmeli alt gezinme (Ana Sayfa, Satışlar, Faturalar, Müşteriler, Ayarlar). Örnek işletme "Örnek Ticaret".
User choice: tarayıcıda çalışan prototip (localStorage, backend yok).

İkinci istek: uygulamanın TÜM özellikleri için ekran + akış (katalog, toplu ekleme, OCR, cari defter, satış iptali ters hareket, carili/carisiz fatura, PDF/e-posta, Stripe kart / NFC Tap to Pay / ödeme linki, kaşe-imza, muhasebeci raporu, tekrarlayan fatura, vergi, raporlar, hatırlatma, bildirim, WhatsApp, 6 dil, abonelik/kota, PWA masaüstü panel, roller).

Üçüncü istek (düzeltmeler): tam 6 dil (TR, EN, FR, DE, IT, ES; Arapça yok), cihaz dilinden otomatik algılama + Ayarlar'da dropdown; eksiksiz ödeme akışları + Ana sayfada Ödeme Al + POS tarzı tahsilat (cari: müşteri+fatura, tutar otomatik; carisiz: tuş takımı); fatura üstünde tam şirket başlığı (logo, ad, telefon, adres, e-posta, vergi no — Ayarlar › İşletme bilgileri), PDF ile aynı.

## Architecture
Frontend-only React + Tailwind. State: `src/inv/store.js` (context + localStorage key `invoicebank_v3`). Sheets are a stack in `Shell.jsx` (SHEETS registry). PDF: html2canvas + jsPDF (`pdf.js`), CSV via Blob, WhatsApp via wa.me. i18n: `i18n.js` (nav, home, page titles in 6 languages; rest Turkish). PWA: `public/manifest.json`, `icon.svg`.

## Implemented
- 2026-12-08 v1: onboarding, auth, setup, home, sales, invoices, customers, settings, PIN.
- 2026-12-08 v2 (tested iteration_2, ~100%): products/bulk/sample catalogs/OCR, sale numbers + cancel by reversal, carili/carisiz invoices, PDF/e-mail/WhatsApp share, mark unpaid, payments (card/NFC/link/cash), customer ledger + statement, stamp/signature toggle, accountant report PDF+CSV+bulk send, recurring invoices, tax suggestion, sales reports, reminders, notification center, WhatsApp templates, plan + quota, team + role preview with guards, desktop panel.
- 2026-12-08 v3 (self-tested by screenshot): language dropdown with exactly 6 languages + auto-detect from device; Home "Ödeme al" button; POS-style Collect (Cari / Carisiz keypad); İşletme bilgileri sheet; invoice company header (logo, name, phone, address, e-mail, tax no) identical in PDF.

## MOCKED
Stripe card charge, NFC Tap to Pay, payment-link settlement, e-mail sending, OCR recognition, plan change, team invites — all simulated in the browser.

## Backlog
- P1: Real Stripe (Checkout / payment links / Terminal Tap to Pay) + backend accounts
- P1: Full translation of all screens in 6 languages
- P2: Real OCR (vision model), real e-mail (Resend), service worker for offline
