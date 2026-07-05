import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X, AlertCircle, Users } from 'lucide-react';
import { fetchPatients, createPatient, updatePatient, deletePatient } from '../lib/api';

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
  created_at: string;
}

interface FormData {
  name: string;
  age: string;
  gender: string;
  phone: string;
  address: string;
}

const emptyForm: FormData = { name: '', age: '', gender: 'Male', phone: '', address: '' };

export default function Patients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      const data = await fetchPatients();
      setPatients(data);
    } catch {
      showToast('Failed to load patients', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.age || parseInt(form.age) < 1 || parseInt(form.age) > 149) e.age = '1-149';
    if (!form.phone.trim()) e.phone = 'Required';
    if (!form.address.trim()) e.address = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        age: parseInt(form.age),
        gender: form.gender,
        phone: form.phone,
        address: form.address,
      };
      if (editingId) {
        await updatePatient(editingId, payload);
        showToast('Patient updated');
      } else {
        await createPatient(payload);
        showToast('Patient added');
      }
      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch {
      showToast('Failed to save patient', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p: Patient) => {
    setForm({
      name: p.name,
      age: String(p.age),
      gender: p.gender,
      phone: p.phone,
      address: p.address,
    });
    setEditingId(p.id);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this patient?')) return;
    try {
      await deletePatient(id);
      showToast('Patient deleted');
      load();
    } catch {
      showToast('Cannot delete patient with invoices', 'error');
    }
  };

  const filtered = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search)
  );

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
          <h1 className="text-2xl font-bold text-stone-900">Patients</h1>
          <p className="text-stone-500 text-sm mt-1">{patients.length} registered patients</p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Add Patient
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
        />
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th className="text-left px-5 py-3 font-semibold text-stone-600">Name</th>
                <th className="text-left px-5 py-3 font-semibold text-stone-600">Age</th>
                <th className="text-left px-5 py-3 font-semibold text-stone-600">Gender</th>
                <th className="text-left px-5 py-3 font-semibold text-stone-600">Phone</th>
                <th className="text-left px-5 py-3 font-semibold text-stone-600">Address</th>
                <th className="text-right px-5 py-3 font-semibold text-stone-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Users size={32} className="mx-auto text-stone-300 mb-2" />
                    <p className="text-stone-400 text-sm">No patients found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-stone-900">{p.name}</td>
                    <td className="px-5 py-3 text-stone-600">{p.age}</td>
                    <td className="px-5 py-3 text-stone-600">{p.gender}</td>
                    <td className="px-5 py-3 text-stone-600">{p.phone}</td>
                    <td className="px-5 py-3 text-stone-600 max-w-[200px] truncate">{p.address}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleEdit(p)}
                          className="p-1.5 text-stone-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={14} />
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
              <h2 className="text-base font-semibold text-stone-900">
                {editingId ? 'Edit Patient' : 'Add Patient'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-stone-400 hover:text-stone-600">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {[
                { key: 'name', label: 'Full Name', type: 'text' },
                { key: 'age', label: 'Age', type: 'number' },
                { key: 'phone', label: 'Phone', type: 'text' },
                { key: 'address', label: 'Address', type: 'text' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-stone-700 mb-1">{field.label}</label>
                  <input
                    type={field.type}
                    value={form[field.key as keyof FormData]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 ${
                      errors[field.key as keyof FormData] ? 'border-red-300' : 'border-stone-200'
                    }`}
                  />
                  {errors[field.key as keyof FormData] && (
                    <p className="text-red-500 text-xs mt-0.5 flex items-center gap-1">
                      <AlertCircle size={10} />
                      {errors[field.key as keyof FormData]}
                    </p>
                  )}
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-stone-100">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-stone-600 hover:text-stone-800 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : editingId ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
