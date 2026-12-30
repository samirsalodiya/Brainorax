import type { jsPDF } from "jspdf";

/** Build a transparent, centered demo-account brand mark for generated PDFs. */
export async function createDemoPdfWatermark(): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = 840;
  canvas.height = 240;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not prepare the demo PDF brand mark.");

  context.globalAlpha = 0.28;
  try {
    const logo = new Image();
    logo.src = new URL("/brainorax-network-icon.webp", window.location.href).href;
    await logo.decode();
    context.drawImage(logo, 370, 4, 100, 100);
  } catch {
    // Keep the two-line brand text even if an icon cannot be loaded.
  }

  context.fillStyle = "#173b70";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "800 48px Arial, sans-serif";
  context.fillText("Brainorax", 420, 145);
  context.font = "700 28px Arial, sans-serif";
  context.fillText("A Digital Career Guide Academy", 420, 202);
  return canvas.toDataURL("image/png");
}

/** Stamp the demo brand watermark at the center of every page in a PDF. */
export function addDemoPdfWatermark(pdf: jsPDF, watermark: string): void {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const width = Math.min(92, pageWidth - 24);
  const height = width * (240 / 840);
  const x = (pageWidth - width) / 2;
  const y = (pageHeight - height) / 2;

  for (let page = 1; page <= pdf.getNumberOfPages(); page += 1) {
    pdf.setPage(page);
    pdf.addImage(watermark, "PNG", x, y, width, height);
  }
}
