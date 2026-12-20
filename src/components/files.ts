export function download(name: string, bytes: Uint8Array, type: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export async function pdf(entries: [string, string][]) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  const accent = rgb(0.96, 0.27, 0.1);
  page.drawText("KUARIVO", { x: 40, y: 774, size: 26, color: accent });
  page.drawText("Resumen de proyecto", { x: 40, y: 710, size: 30 });
  let y = 648;
  for (const [key, value] of entries) {
    page.drawText(key, { x: 40, y, size: 12, color: accent });
    y -= 22;
    let line = "";
    for (const word of value.split(" ")) {
      if (font.widthOfTextAtSize(line + word, 13) > 512) {
        page.drawText(line, { x: 40, y, size: 13, font });
        line = "";
        y -= 18;
      }
      line += word + " ";
    }
    page.drawText(line, { x: 40, y, size: 13, font });
    y -= 38;
  }
  page.drawText(
    "Documento de planificación local. Alcance y precio pendientes de validación.",
    { x: 40, y: 36, size: 10 },
  );
  download("KUARIVO-proyecto.pdf", await doc.save(), "application/pdf");
}
