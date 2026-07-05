import { useEffect, useState, useMemo } from 'react';
import { Plus, Trash2, AlertCircle, Receipt, Check } from 'lucide-react';
import { fetchPatients, fetchServices, createInvoice, createInvoiceItem } from '../lib/api';

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
}

interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
}

interface LineItem {
  service_id: string;
  quantity: number;
  price: number;
  name: string;
  category: string;
}

export default function CreateInvoice() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [patientId, setPatientId] = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [taxPercent, setTaxPercent] = useState('5');
  const [discount, setDiscount] = useState('0');
  const [paymentStatus, setPaymentStatus] = useState('Pending');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    async function load() {
      try {
        const [p, s] = await Promise.all([fetchPatients(), fetchServices()]);
        setPatients(p);
        setServices(s);
      } catch {
        showToast('Failed to load data', 'error');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const subtotal = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [lineItems]
  );

  const taxAmount = useMemo(() => subtotal * (parseFloat(taxPercent) / 100 || 0), [subtotal, taxPercent]);
  const discountAmount = useMemo(() => parseFloat(discount) || 0, [discount]);
  const total = useMemo(() => Math.max(0, subtotal + taxAmount - discountAmount), [subtotal, taxAmount, discountAmount]);

  const addLineItem = () => {
    setLineItems([...lineItems, { service_id: '', quantity: 1, price: 0, name: '', category: '' }]);
  };

  const updateLineItem = (index: number, field: string, value: string | number) => {
    const updated = [...lineItems];
    if (field === 'service_id') {
      const service = services.find((s) => s.id === value);
      if (service) {
        updated[index] = {
          ...updated[index],
          service_id: service.id,
          price: Number(service.price),
          name: service.name,
          category: service.category,
        };
      }
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setLineItems(updated);
  };

  const removeLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!patientId) e.patient = 'Select a patient';
    if (lineItems.length === 0) e.items = 'Add at least one service';
    if (lineItems.some((item) => !item.service_id)) e.items = 'All items must have a service selected';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const invoice = await createInvoice({
        patient_id: patientId,
        subtotal: Math.round(subtotal * 100) / 100,
        tax: Math.round(taxAmount * 100) / 100,
        discount: Math.round(discountAmount * 100) / 100,
        total: Math.round(total * 100) / 100,
        payment_status: paymentStatus,
      });

      for (const item of lineItems) {
        await createInvoiceItem({
          invoice_id: invoice.id,
          service_id: item.service_id,
          quantity: item.quantity,
          price: item.price,
        });
      }

      setSuccess(true);
      showToast('Invoice created successfully');
      setPatientId('');
      setLineItems([]);
      setTaxPercent('5');
      setDiscount('0');
      setPaymentStatus('Pending');
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      showToast('Failed to create invoice', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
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

      <div>
        <h1 className="text-2xl font-bold text-stone-900">Create Invoice</h1>
        <p className="text-stone-500 text-sm mt-1">Generate a new billing invoice</p>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
            <Check size={16} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-800">Invoice Created</p>
            <p className="text-xs text-emerald-600">The invoice has been saved to the database.</p>
          </div>
        </div>
      )}

      {/* Patient Selection */}
      <div className="bg-white rounded-xl border border-stone-200 p-5">
        <h2 className="text-sm font-semibold text-stone-900 mb-3">Patient</h2>
        <select
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 ${
            errors.patient ? 'border-red-300' : 'border-stone-200'
          }`}
        >
          <option value="">Select a patient...</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} - {p.age}y, {p.gender}
            </option>
          ))}
        </select>
        {errors.patient && (
          <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
            <AlertCircle size={10} /> {errors.patient}
          </p>
        )}
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-xl border border-stone-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-stone-900">Services</h2>
          <button
            onClick={addLineItem}
            className="flex items-center gap-1.5 text-teal-600 hover:text-teal-700 text-xs font-medium"
          >
            <Plus size={14} />
            Add Service
          </button>
        </div>

        {errors.items && (
          <p className="text-red-500 text-xs mb-3 flex items-center gap-1">
            <AlertCircle size={10} /> {errors.items}
          </p>
        )}

        {lineItems.length === 0 ? (
          <div className="py-8 text-center border-2 border-dashed border-stone-200 rounded-lg">
            <Receipt size={24} className="mx-auto text-stone-300 mb-2" />
            <p className="text-stone-400 text-sm">No services added yet</p>
            <button
              onClick={addLineItem}
              className="mt-2 text-teal-600 text-xs font-medium hover:text-teal-700"
            >
              Add a service
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-12 gap-2 text-xs font-medium text-stone-500 px-1">
              <div className="col-span-5">Service</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2 text-right">Price</div>
              <div className="col-span-1 text-center">Qty</div>
              <div className="col-span-1 text-right">Total</div>
              <div className="col-span-1" />
            </div>
            {lineItems.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-5">
                  <select
                    value={item.service_id}
                    onChange={(e) => updateLineItem(index, 'service_id', e.target.value)}
                    className="w-full px-2 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  >
                    <option value="">Select...</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <span className="text-xs text-stone-500">{item.category || '-'}</span>
                </div>
                <div className="col-span-2 text-right text-sm text-stone-700">
                  Rs.{item.price.toLocaleString()}
                </div>
                <div className="col-span-1">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateLineItem(index, 'quantity', parseInt(e.target.value) || 1)}
                    className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>
                <div className="col-span-1 text-right text-sm font-semibold text-stone-900">
                  Rs.{(item.price * item.quantity).toLocaleString()}
                </div>
                <div className="col-span-1 text-right">
                  <button
                    onClick={() => removeLineItem(index)}
                    className="p-1 text-stone-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Calculation Summary */}
      <div className="bg-white rounded-xl border border-stone-200 p-5">
        <h2 className="text-sm font-semibold text-stone-900 mb-4">Bill Summary</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-stone-500">Subtotal</span>
            <span className="font-medium text-stone-900">Rs.{subtotal.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-stone-500 text-sm">Tax</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="100"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-16 px-2 py-1 border border-stone-200 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              <span className="text-stone-400 text-xs">%</span>
              <span className="text-sm font-medium text-stone-900 min-w-[60px] text-right">
                Rs.{taxAmount.toLocaleString()
                  .replace(/\.(\d)$/, '.$10')
                  .replace(/\.(\d{2})\d+$/, '.$1')}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-stone-500 text-sm">Discount</span>
            <div className="flex items-center gap-2">
              <span className="text-stone-400 text-xs">Rs.</span>
              <input
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-20 px-2 py-1 border border-stone-200 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              <span className="text-sm font-medium text-stone-900 min-w-[60px] text-right">
                -Rs.{discountAmount.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
            <span className="text-base font-semibold text-stone-900">Total</span>
            <span className="text-xl font-bold text-teal-700">Rs.{total.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <span className="text-stone-500 text-sm">Payment Status</span>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="px-3 py-1.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={saving}
        className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
      >
        {saving ? (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <Receipt size={16} />
        )}
        {saving ? 'Creating Invoice...' : 'Generate Invoice'}
      </button>
    </div>
  );
}
