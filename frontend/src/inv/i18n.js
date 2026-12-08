import { useApp, resolveLang } from "./store";

const D = {
  tr: { home: "Ana Sayfa", sales: "Satışlar", invoices: "Faturalar", customers: "Müşteriler", settings: "Ayarlar", newSale: "Yeni satış", today: "Bugünkü satış", receivable: "Açık alacak", lowStock: "Düşük stok", gm: "Günaydın", gd: "İyi günler", ge: "İyi akşamlar", sub: "Bugünkü işlerinize tek ekrandan göz atın.", collect: "Ödeme al", products: "Ürünler", reports: "Raporlar", all: "Tümü" },
  en: { home: "Home", sales: "Sales", invoices: "Invoices", customers: "Customers", settings: "Settings", newSale: "New sale", today: "Today's sales", receivable: "Receivables", lowStock: "Low stock", gm: "Good morning", gd: "Good afternoon", ge: "Good evening", sub: "Your business at a glance.", collect: "Take payment", products: "Products", reports: "Reports", all: "All" },
  fr: { home: "Accueil", sales: "Ventes", invoices: "Factures", customers: "Clients", settings: "Réglages", newSale: "Nouvelle vente", today: "Ventes du jour", receivable: "Créances", lowStock: "Stock faible", gm: "Bonjour", gd: "Bon après-midi", ge: "Bonsoir", sub: "Votre activité en un coup d'œil.", collect: "Encaisser", products: "Produits", reports: "Rapports", all: "Tout" },
  de: { home: "Start", sales: "Verkäufe", invoices: "Rechnungen", customers: "Kunden", settings: "Einstellungen", newSale: "Neuer Verkauf", today: "Umsatz heute", receivable: "Offene Posten", lowStock: "Wenig Bestand", gm: "Guten Morgen", gd: "Guten Tag", ge: "Guten Abend", sub: "Ihr Geschäft auf einen Blick.", collect: "Kassieren", products: "Produkte", reports: "Berichte", all: "Alle" },
  it: { home: "Home", sales: "Vendite", invoices: "Fatture", customers: "Clienti", settings: "Impostazioni", newSale: "Nuova vendita", today: "Vendite di oggi", receivable: "Crediti aperti", lowStock: "Scorte basse", gm: "Buongiorno", gd: "Buon pomeriggio", ge: "Buonasera", sub: "La tua attività a colpo d'occhio.", collect: "Incassa", products: "Prodotti", reports: "Report", all: "Tutto" },
  es: { home: "Inicio", sales: "Ventas", invoices: "Facturas", customers: "Clientes", settings: "Ajustes", newSale: "Nueva venta", today: "Ventas de hoy", receivable: "Por cobrar", lowStock: "Stock bajo", gm: "Buenos días", gd: "Buenas tardes", ge: "Buenas noches", sub: "Tu negocio de un vistazo.", collect: "Cobrar", products: "Productos", reports: "Informes", all: "Todo" },
};

export const useT = () => {
  const { biz } = useApp();
  const l = resolveLang(biz?.setup?.language || "tr");
  return (k) => D[l][k] ?? D.tr[k];
};
