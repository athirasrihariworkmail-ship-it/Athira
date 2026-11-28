import React from 'react';
import { Download, FileText, Printer, X } from 'lucide-react';
import { downloadInvoicePdf } from '../lib/invoicePdf.ts';
import { InvoiceData } from '../types/index.ts';

interface InvoiceModalProps {
  invoice: InvoiceData;
  onClose: () => void;
}

export function InvoiceModal({ invoice, onClose }: InvoiceModalProps) {
  const issuedFormatted = new Date(invoice.issuedAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#49352F]/50 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
      <div className="bg-white border border-[#F6E28D] rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden my-auto">
        {/* Header Bar */}
        <div className="bg-[#FEF5C8] px-6 py-4 flex items-center justify-between border-b border-[#F6E28D]">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#8F6200]" aria-hidden="true" />
            <h2
              id="invoice-modal-title"
              className="font-display text-lg font-semibold text-[#49352F]"
            >
              Tax Invoice · {invoice.invoiceNumber}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#49352F] hover:bg-[#F6E28D]/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-6 sm:p-8 space-y-6 text-sm text-[#49352F] max-h-[75vh] overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#F6E28D]/70">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#49352F]">
                {invoice.hotel.name}
              </h3>
              <p className="text-xs text-[#765C54] mt-1">
                Phone: {invoice.hotel.phone} · Email: {invoice.hotel.email}
              </p>
              <p className="text-xs text-[#765C54] mt-0.5">
                GSTIN: <span className="font-mono">{invoice.hotel.gstin}</span>
              </p>
              <p className="text-xs text-[#765C54] mt-0.5">{invoice.hotel.address}</p>
            </div>
            <div className="sm:text-right space-y-1 text-xs">
              <p className="font-semibold text-[#8F6200]">Official Tax Invoice</p>
              <p className="font-mono text-[#49352F]">{invoice.invoiceNumber}</p>
              <p className="text-[#765C54]">
                Order ID: <span className="font-mono text-[#49352F]">{invoice.orderCode}</span>
              </p>
              <p className="text-[#765C54]">{issuedFormatted}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#8F6200]">Billed To</p>
              <p className="font-semibold text-[#49352F]">{invoice.customer.name}</p>
              <p className="text-xs text-[#765C54] tabular-nums">
                {invoice.customer.phone} · {invoice.customer.email}
              </p>
              <p className="text-xs text-[#765C54] leading-relaxed">
                {invoice.customer.deliveryAddress}
              </p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-xs font-semibold text-[#8F6200]">Payment Summary</p>
              <p className="text-xs text-[#49352F]">
                Method:{' '}
                <span className="font-medium">
                  {invoice.payment.method === 'RAZORPAY'
                    ? 'Online Payment (Razorpay)'
                    : 'Cash on Delivery'}
                </span>
              </p>
              <p className="text-xs text-[#49352F]">
                Payment Status:{' '}
                <span className="font-semibold text-[#8F6200]">
                  {invoice.payment.status}
                </span>
              </p>
              <p className="text-xs text-[#765C54]">
                Order Status: {invoice.orderStatus.replace(/_/g, ' ')}
              </p>
              {invoice.payment.razorpayPaymentId && (
                <p className="text-xs font-mono text-[#765C54]">
                  Ref: {invoice.payment.razorpayPaymentId}
                </p>
              )}
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-[#F6E28D]/80 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FFFDF2] text-xs text-[#765C54] border-b border-[#F6E28D]/80">
                  <th className="py-2.5 px-4 font-medium">Item</th>
                  <th className="py-2.5 px-3 font-medium text-right">Qty</th>
                  <th className="py-2.5 px-3 font-medium text-right">Price</th>
                  <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6E28D]/50">
                {invoice.items.map((item, idx) => (
                  <tr key={`${item.name}-${idx}`}>
                    <td className="py-2.5 px-4 font-medium text-[#49352F]">
                      {item.name}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#765C54]">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#765C54]">
                      ₹{item.unitPrice.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums font-medium text-[#49352F]">
                      ₹{item.lineTotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tax & Total Breakdown */}
          <div className="flex justify-end">
            <div className="w-full sm:w-72 space-y-2 text-xs">
              <div className="flex justify-between text-[#765C54]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#49352F]">
                  ₹{invoice.breakdown.subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[#765C54]">
                <span>CGST ({invoice.breakdown.cgstRatePercent}%)</span>
                <span className="tabular-nums">
                  ₹{invoice.breakdown.cgstAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[#765C54]">
                <span>SGST ({invoice.breakdown.sgstRatePercent}%)</span>
                <span className="tabular-nums">
                  ₹{invoice.breakdown.sgstAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[#765C54]">
                <span>Eco Packaging Charge</span>
                <span className="tabular-nums">
                  ₹{invoice.breakdown.packagingFee.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[#765C54]">
                <span>Delivery Fee</span>
                <span className="tabular-nums">
                  {invoice.breakdown.deliveryFee === 0
                    ? 'FREE'
                    : `₹${invoice.breakdown.deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="pt-2 border-t border-[#F6E28D] flex justify-between text-base font-semibold text-[#8F6200]">
                <span>Total Payable</span>
                <span className="tabular-nums">
                  ₹{invoice.breakdown.totalPayable.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-[#FFFDF2] border-t border-[#F6E28D] flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full border border-[#D4A12A] text-[#49352F] text-sm font-medium hover:bg-[#FEF5C8] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={() => downloadInvoicePdf(invoice)}
            className="inline-flex items-center gap-2 px-5 py-2 min-h-[40px] rounded-full bg-[#8F6200] text-white text-sm font-medium hover:bg-[#744E00] transition-colors shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download Invoice</span>
          </button>
        </div>
      </div>
    </div>
  );
}
