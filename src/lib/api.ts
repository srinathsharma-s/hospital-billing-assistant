import { supabase } from './supabase';

// Patient APIs
export async function fetchPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function fetchPatient(id: string) {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createPatient(patient: {
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
}) {
  const { data, error } = await supabase
    .from('patients')
    .insert(patient)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updatePatient(
  id: string,
  updates: Partial<{
    name: string;
    age: number;
    gender: string;
    phone: string;
    address: string;
  }>
) {
  const { data, error } = await supabase
    .from('patients')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePatient(id: string) {
  const { error } = await supabase.from('patients').delete().eq('id', id);
  if (error) throw error;
}

// Service APIs
export async function fetchServices(search?: string) {
  let query = supabase.from('services').select('*').order('category');
  if (search) {
    query = query.ilike('name', `%${search}%`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function createService(service: {
  name: string;
  category: string;
  price: number;
}) {
  const { data, error } = await supabase
    .from('services')
    .insert(service)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateService(
  id: string,
  updates: Partial<{
    name: string;
    category: string;
    price: number;
  }>
) {
  const { data, error } = await supabase
    .from('services')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteService(id: string) {
  const { error } = await supabase.from('services').delete().eq('id', id);
  if (error) throw error;
}

// Invoice APIs
export async function fetchInvoices() {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, patient:patients(name), invoice_items(*, service:services(name, category))')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function fetchInvoice(id: string) {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, patient:patients(name, phone, address), invoice_items(*, service:services(name, category))')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createInvoice(invoice: {
  patient_id: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_status: string;
}) {
  const { data, error } = await supabase
    .from('invoices')
    .insert(invoice)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function createInvoiceItem(item: {
  invoice_id: string;
  service_id: string;
  quantity: number;
  price: number;
}) {
  const { data, error } = await supabase
    .from('invoice_items')
    .insert(item)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateInvoiceStatus(id: string, payment_status: string) {
  const { data, error } = await supabase
    .from('invoices')
    .update({ payment_status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteInvoice(id: string) {
  const { error } = await supabase.from('invoices').delete().eq('id', id);
  if (error) throw error;
}

// Dashboard stats
export async function fetchDashboardStats() {
  const [patientsRes, invoicesRes] = await Promise.all([
    supabase.from('patients').select('id', { count: 'exact', head: true }),
    supabase.from('invoices').select('total, payment_status'),
  ]);

  if (patientsRes.error) throw patientsRes.error;
  if (invoicesRes.error) throw invoicesRes.error;

  const totalPatients = patientsRes.count ?? 0;
  const totalInvoices = invoicesRes.data.length;
  const totalRevenue = invoicesRes.data.reduce((sum, inv) => sum + Number(inv.total), 0);
  const paidRevenue = invoicesRes.data
    .filter((inv) => inv.payment_status === 'Paid')
    .reduce((sum, inv) => sum + Number(inv.total), 0);
  const pendingRevenue = invoicesRes.data
    .filter((inv) => inv.payment_status === 'Pending')
    .reduce((sum, inv) => sum + Number(inv.total), 0);

  return {
    totalPatients,
    totalInvoices,
    totalRevenue,
    paidRevenue,
    pendingRevenue,
  };
}

export async function fetchRecentInvoices() {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, patient:patients(name)')
    .order('created_at', { ascending: false })
    .limit(5);
  if (error) throw error;
  return data;
}
