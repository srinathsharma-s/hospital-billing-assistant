import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  FileText,
  Eye,
  Download,
  AlertCircle,
  Filter,
  X,
} from 'lucide-react';
import { fetchInvoices, fetchInvoice, updateInvoiceStatus, deleteInvoice } from '../lib/api';

interface InvoiceItem {
  id: string;
  service_id: string;
  quantity: number;
  price: number;
  service: { name: string; category: string };
}

interface Invoice {
  id: string;
  patient_id: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_status: string;
  created_at: string;
  patient: { name: string; phone?: string; address?: string };
  invoice_items: InvoiceItem[];
}

const statusColors: Record<string, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Overdue: 'bg-red-50 text-red-700 border-red-200',
};

export default function InvoiceHistory() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      const data = await fetchInvoices();
      setInvoices(data);
    } catch {
      showToast('Failed to load invoices', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleView = async (id: string) => {
    try {
      const data = await fetchInvoice(id);
      setSelectedInvoice(data);
    } catch {
      showToast('Failed to load invoice details', 'error');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateInvoiceStatus(id, status);
      showToast('Status updated');
      load();
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this invoice?')) return;
    try {
      await deleteInvoice(id);
      showToast('Invoice deleted');
      load();
    } catch {
      showToast('Failed to delete invoice', 'error');
    }
  };

  const exportPDF = (invoice: Invoice) => {
    const items = invoice.invoice_items
      .map(
        (item) =>
          `${item.service?.name ?? 'Service'} | Qty: ${item.quantity} | Price: Rs.${Number(item.price).toFixed(2)} | Total: Rs.${(Number(item.price) * item.quantity).toFixed(2)}`
      )
      .join('\n');

    const content = `
=======================================
       MEDBILL HOSPITAL
       Hospital Billing Invoice
=======================================

Invoice ID: ${invoice.id}
Date: ${new Date(invoice.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
Payment Status: ${invoice.payment_status}

--- PATIENT ---
Name: ${invoice.patient?.name ?? 'Unknown'}
${invoice.patient?.phone ? `Phone: ${invoice.patient.phone}` : ''}
${invoice.patient?.address ? `Address: ${invoice.patient.address}` : ''}

--- SERVICES ---
${items}

--- BILL SUMMARY ---
Subtotal:  Rs.${Number(invoice.subtotal).toFixed(2)}
Tax:       Rs.${Number(invoice.tax).toFixed(2)}
Discount: -Rs.${Number(invoice.discount).toFixed(2)}
=======================================
TOTAL:     Rs.${Number(invoice.total).toFixed(2)}
=======================================

Thank you for choosing MedBill Hospital.
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${invoice.id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Invoice exported');
  };

  const filtered = invoices.filter((inv) => {
    const matchSearch =
      !search ||
      inv.patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
      inv.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || inv.payment_status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg border shadow-lg text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Invoice History</h1>
          <p className="text-stone-500 text-sm mt-1">{invoices.length} total invoices</p>
        </div>
        <Link
          to="/invoices/create"
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          <FileText size={16} />
          New Invoice
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search by patient or invoice ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-stone-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th className="text-left px-5 py-3 font-semibold text-stone-600">Invoice ID</th>
                <th className="text-left px-5 py-3 font-semibold text-stone-600">Patient</th>
                <th className="text-left px-5 py-3 font-semibold text-stone-600">Date</th>
                <th className="text-right px-5 py-3 font-semibold text-stone-600">Amount</th>
                <th className="text-center px-5 py-3 font-semibold text-stone-600">Status</th>
                <th className="text-right px-5 py-3 font-semibold text-stone-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <FileText size={32} className="mx-auto text-stone-300 mb-2" />
                    <p className="text-stone-400 text-sm">No invoices found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-stone-500">
                      {inv.id.slice(0, 8)}...
                    </td>
                    <td className="px-5 py-3 font-medium text-stone-900">
                      {inv.patient?.name ?? 'Unknown'}
                    </td>
                    <td className="px-5 py-3 text-stone-600">
                      {new Date(inv.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-stone-900">
                      Rs.{Number(inv.total).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <select
                        value={inv.payment_status}
                        onChange={(e) => handleStatusChange(inv.id, e.target.value)}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border cursor-pointer ${
                          statusColors[inv.payment_status] ?? ''
                        }`}
                      >
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleView(inv.id)}
                          className="p-1.5 text-stone-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => exportPDF(inv)}
                          className="p-1.5 text-stone-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="Export"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(inv.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
              <h2 className="text-base font-semibold text-stone-900">Invoice Details</h2>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-stone-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-stone-400 text-xs">Invoice ID</p>
                    <p className="font-mono text-xs text-stone-700">{selectedInvoice.id}</p>
                  </div>
                  <div>
                    <p className="text-stone-400 text-xs">Date</p>
                    <p className="text-stone-700">
                      {new Date(selectedInvoice.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-stone-400 text-xs">Patient</p>
                    <p className="text-stone-700 font-medium">{selectedInvoice.patient?.name}</p>
                  </div>
                  <div>
                    <p className="text-stone-400 text-xs">Status</p>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        statusColors[selectedInvoice.payment_status] ?? ''
                      }`}
                    >
                      {selectedInvoice.payment_status}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-2">
                  Services
                </h3>
                <div className="space-y-2">
                  {selectedInvoice.invoice_items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-sm py-2 border-b border-stone-100 last:border-0"
                    >
                      <div>
                        <p className="text-stone-800 font-medium">{item.service?.name ?? 'Service'}</p>
                        <p className="text-stone-400 text-xs">{item.service?.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-stone-700">
                          {item.quantity} x Rs.{Number(item.price).toFixed(2)}
                        </p>
                        <p className="text-stone-900 font-semibold">
                          Rs.{(Number(item.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-stone-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Subtotal</span>
                  <span className="text-stone-700">Rs.{Number(selectedInvoice.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Tax</span>
                  <span className="text-stone-700">Rs.{Number(selectedInvoice.tax).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Discount</span>
                  <span className="text-stone-700">-Rs.{Number(selectedInvoice.discount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-stone-200">
                  <span className="font-semibold text-stone-900">Total</span>
                  <span className="font-bold text-teal-700 text-lg">
                    Rs.{Number(selectedInvoice.total).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => exportPDF(selectedInvoice)}
                className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                <Download size={14} />
                Export Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
