import { jsPDF } from 'jspdf';
import { InvoiceData } from '../types/index.ts';

function formatCurrencyPdf(amount: number): string {
  return `INR ${amount.toFixed(2)}`;
}

export function downloadInvoicePdf(invoice: InvoiceData): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  let y = 48;

  // Soft cream & pastel blush header band
  doc.setFillColor(251, 229, 232); // #FBE5E8
  doc.rect(0, 0, pageWidth, 118, 'F');

  doc.setTextColor(73, 53, 47); // #49352F
  doc.setFont('times', 'bold');
  doc.setFontSize(24);
  doc.text('Athira Hotel', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(118, 92, 84);
  doc.text(`Phone: ${invoice.hotel.phone}  |  Email: ${invoice.hotel.email}`, margin, y + 18);
  doc.text(`GSTIN: ${invoice.hotel.gstin}`, margin, y + 32);
  doc.text(invoice.hotel.address, margin, y + 46, { maxWidth: 280 });

  // Tax Invoice Title (right side)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(150, 75, 91); // #964B5B
  doc.text('TAX INVOICE', pageWidth - margin, y, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(73, 53, 47);
  doc.text(`Invoice No: ${invoice.invoiceNumber}`, pageWidth - margin, y + 18, {
    align: 'right',
  });
  doc.text(`Order ID: ${invoice.orderCode}`, pageWidth - margin, y + 32, {
    align: 'right',
  });
  const issuedDate = new Date(invoice.issuedAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  doc.text(`Date: ${issuedDate}`, pageWidth - margin, y + 46, {
    align: 'right',
  });

  y = 144;

  // Customer & Payment Info Two-Column Strip
  doc.setDrawColor(244, 198, 207); // #F4C6CF
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(150, 75, 91);
  doc.text('BILL TO', margin, y);
  doc.text('PAYMENT DETAILS', pageWidth / 2 + 20, y);

  y += 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(73, 53, 47);
  doc.text(invoice.customer.name, margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Phone: ${invoice.customer.phone}`, margin, y + 15);
  doc.text(`Email: ${invoice.customer.email}`, margin, y + 29);
  const addressLines = doc.splitTextToSize(
    `Address: ${invoice.customer.deliveryAddress}`,
    230
  );
  doc.text(addressLines, margin, y + 43);

  const rightX = pageWidth / 2 + 20;
  doc.text(
    `Method: ${invoice.payment.method === 'RAZORPAY' ? 'Online (Razorpay)' : 'Cash on Delivery'}`,
    rightX,
    y
  );
  doc.text(`Payment Status: ${invoice.payment.status}`, rightX, y + 15);
  doc.text(`Order Status: ${invoice.orderStatus.replace(/_/g, ' ')}`, rightX, y + 29);
  if (invoice.payment.razorpayPaymentId) {
    doc.text(`Transaction ID: ${invoice.payment.razorpayPaymentId}`, rightX, y + 43);
  }

  y += Math.max(addressLines.length * 12 + 46, 76);

  // Table Header
  doc.setFillColor(255, 248, 237); // #FFF8ED
  doc.rect(margin, y, pageWidth - margin * 2, 26, 'F');
  doc.setDrawColor(244, 198, 207);
  doc.rect(margin, y, pageWidth - margin * 2, 26, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(73, 53, 47);
  doc.text('Item Description', margin + 10, y + 17);
  doc.text('Qty', pageWidth - margin - 185, y + 17, { align: 'right' });
  doc.text('Unit Price', pageWidth - margin - 100, y + 17, { align: 'right' });
  doc.text('Total', pageWidth - margin - 10, y + 17, { align: 'right' });

  y += 26;

  // Table Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  for (const item of invoice.items) {
    if (y > 700) {
      doc.addPage();
      y = 50;
    }
    doc.setDrawColor(244, 224, 228);
    doc.line(margin, y + 24, pageWidth - margin, y + 24);

    doc.setTextColor(73, 53, 47);
    doc.text(item.name, margin + 10, y + 16, { maxWidth: 260 });
    doc.text(String(item.quantity), pageWidth - margin - 185, y + 16, {
      align: 'right',
    });
    doc.text(formatCurrencyPdf(item.unitPrice), pageWidth - margin - 100, y + 16, {
      align: 'right',
    });
    doc.text(formatCurrencyPdf(item.lineTotal), pageWidth - margin - 10, y + 16, {
      align: 'right',
    });
    y += 26;
  }

  y += 18;

  // Totals Summary Block
  const summaryX = pageWidth - margin - 220;
  const valX = pageWidth - margin - 10;

  const drawSummaryRow = (label: string, value: string, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 11 : 9.5);
    doc.setTextColor(bold ? 150 : 73, bold ? 75 : 53, bold ? 91 : 47);
    doc.text(label, summaryX, y);
    doc.text(value, valX, y, { align: 'right' });
    y += bold ? 22 : 17;
  };

  drawSummaryRow('Subtotal', formatCurrencyPdf(invoice.breakdown.subtotal));
  drawSummaryRow(
    `CGST (${invoice.breakdown.cgstRatePercent}%)`,
    formatCurrencyPdf(invoice.breakdown.cgstAmount)
  );
  drawSummaryRow(
    `SGST (${invoice.breakdown.sgstRatePercent}%)`,
    formatCurrencyPdf(invoice.breakdown.sgstAmount)
  );
  drawSummaryRow(
    'Eco Packaging Charge',
    formatCurrencyPdf(invoice.breakdown.packagingFee)
  );
  drawSummaryRow(
    'Delivery Charge',
    invoice.breakdown.deliveryFee === 0
      ? 'FREE'
      : formatCurrencyPdf(invoice.breakdown.deliveryFee)
  );

  doc.setDrawColor(244, 198, 207);
  doc.line(summaryX, y - 6, pageWidth - margin, y - 6);
  y += 8;
  drawSummaryRow(
    'Total Payable',
    formatCurrencyPdf(invoice.breakdown.totalPayable),
    true
  );

  // Footer note
  y += 28;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(118, 92, 84);
  doc.text(
    'Thank you for dining with Athira Hotel. We look forward to serving you again.',
    pageWidth / 2,
    y,
    { align: 'center' }
  );

  doc.save(`Athira-Hotel-Invoice-${invoice.orderCode}.pdf`);
}
