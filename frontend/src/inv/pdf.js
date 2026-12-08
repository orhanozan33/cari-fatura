import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export const downloadPdf = async (node, filename) => {
  const canvas = await html2canvas(node, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const m = 36;
  const w = Math.min(W - m * 2, (canvas.width / 2) * 1.15);
  const h = (canvas.height * w) / canvas.width;
  const img = canvas.toDataURL("image/jpeg", 0.92);
  for (let off = 0; off < h; off += H - m * 2) {
    if (off) pdf.addPage();
    pdf.addImage(img, "JPEG", (W - w) / 2, m - off, w, h);
  }
  pdf.save(filename);
};

export const downloadCsv = (rows, filename) => {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
};

export const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

export const openWhatsApp = (phone, text) => {
  const digits = (phone || "").replace(/\D/g, "");
  window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
};
