import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export type ReportSection = { title: string; rows: Record<string, unknown>[] };
export type ReportIdentity = { rc_number?: string | null; tax_id?: string | null; registered_address?: string | null; tax_office?: string | null };

function text(value: unknown): string {
  const valueText = typeof value === 'object' && value !== null ? JSON.stringify(value, null, 2) : String(value ?? '—');
  return valueText.replaceAll('₦', 'NGN ').replace(/[–—]/g, '-').replace(/[•·]/g, '|');
}

/** Pure data layout; repeated headers and automatic cell/page breaks prevent clipped reports. */
export function buildReportPdf(title: string, sections: ReportSection[], identity: ReportIdentity = {}, logoData?: string, timestamp = new Date().toISOString()) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const primary = [20, 49, 85] as [number, number, number];
  const accent = [225, 108, 39] as [number, number, number];
  const header = () => {
    doc.setFillColor(...primary); doc.rect(0, 0, pageWidth, 3, 'F');
    if (logoData) doc.addImage(logoData, 'PNG', 14, 8, 22, 20);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(...primary);
    doc.text('GEEKIE I-SOLUTIONS LIMITED', logoData ? 41 : 14, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
    doc.text(`RC: ${identity.rc_number ?? 'Not supplied'} | Tax ID: ${identity.tax_id ?? 'Not supplied'}`, logoData ? 41 : 14, 22);
    doc.text(`Generated: ${timestamp} | Currency: NGN`, logoData ? 41 : 14, 27);
    doc.setDrawColor(...accent); doc.line(14, 32, 196, 32);
  };
  header();
  doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.setTextColor(...primary);
  const titleLines = doc.splitTextToSize(text(title), 180) as string[];
  doc.text(titleLines, 14, 42);
  let y = 46 + titleLines.length * 5;
  for (const section of sections) {
    if (y > 248) { doc.addPage(); header(); y = 42; }
    doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(...primary); doc.text(text(section.title), 14, y);
    const keys = [...new Set(section.rows.flatMap(row => Object.keys(row)))];
    const compact = keys.length > 7;
    const body = compact ? section.rows.flatMap((row, index) => [
      [`Record ${index + 1}`, ''],
      ...Object.entries(row).map(([key, value]) => [key.replaceAll('_', ' '), text(value)]),
    ]) : section.rows.map(row => keys.map(key => text(row[key])));
    autoTable(doc, {
      startY: y + 4,
      head: [compact ? ['Field', 'Value / evidence'] : keys.length ? keys.map(k => text(k).replaceAll('_', ' ')) : ['Records']],
      body: section.rows.length ? body : [['No records in this period.']],
      theme: 'striped', margin: { top: 39, bottom: 22, left: 14, right: 14 },
      styles: { font: 'helvetica', fontSize: 8, cellPadding: 2.5, overflow: 'linebreak', lineWidth: 0 },
      headStyles: { fillColor: primary, textColor: [255, 255, 255] },
      rowPageBreak: 'auto',
      didDrawPage: () => { if (doc.getCurrentPageInfo().pageNumber > 1) header(); },
    });
    y = ((doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 20) + 12;
  }
  const count = doc.getNumberOfPages();
  for (let i = 1; i <= count; i++) {
    doc.setPage(i); doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(...primary);
    doc.text('Private company record | Review pack, not proof of filing or remittance', 14, 283);
    doc.text(`Page ${i} / ${count}`, 196, 283, { align: 'right' });
  }
  doc.setProperties({ title, author: 'Geekie I-Solutions Limited', subject: 'Financial review and supporting schedules' });
  return doc.output('blob');
}

export async function reportLogo(url: string) {
  const image = new Image(); image.crossOrigin = 'anonymous'; image.src = url; await image.decode();
  const canvas = document.createElement('canvas'); canvas.width = 314; canvas.height = 274;
  const context = canvas.getContext('2d'); if (!context) throw new Error('Unable to prepare company logo');
  context.drawImage(image, 0, 0, canvas.width, canvas.height); return canvas.toDataURL('image/png');
}

export function downloadReport(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
  anchor.href = url; anchor.download = `${name}.pdf`; document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}