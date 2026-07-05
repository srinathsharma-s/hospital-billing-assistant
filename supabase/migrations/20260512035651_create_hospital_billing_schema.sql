/*
  # Hospital Billing Assistant - Database Schema

  1. New Tables
    - `patients`
      - `id` (uuid, primary key, auto-generated)
      - `name` (text, not null) - Full name of the patient
      - `age` (integer, not null) - Age of the patient
      - `gender` (text, not null) - Gender (Male/Female/Other)
      - `phone` (text, not null) - Phone number
      - `address` (text, not null) - Residential address
      - `created_at` (timestamptz, default now())

    - `services`
      - `id` (uuid, primary key, auto-generated)
      - `name` (text, not null) - Service name
      - `category` (text, not null) - Category (Consultation, Room, Lab, Imaging, Medicine)
      - `price` (numeric(10,2), not null) - Price of the service
      - `created_at` (timestamptz, default now())

    - `invoices`
      - `id` (uuid, primary key, auto-generated)
      - `patient_id` (uuid, foreign key to patients.id, not null)
      - `subtotal` (numeric(12,2), default 0) - Sum of all items before tax/discount
      - `tax` (numeric(12,2), default 0) - Tax amount
      - `discount` (numeric(12,2), default 0) - Discount amount
      - `total` (numeric(12,2), default 0) - Final total after tax and discount
      - `payment_status` (text, default 'Pending') - Payment status (Pending/Paid/Overdue)
      - `created_at` (timestamptz, default now())

    - `invoice_items`
      - `id` (uuid, primary key, auto-generated)
      - `invoice_id` (uuid, foreign key to invoices.id, on delete cascade, not null)
      - `service_id` (uuid, foreign key to services.id, not null)
      - `quantity` (integer, default 1) - Quantity of the service
      - `price` (numeric(10,2), not null) - Price at time of invoice

  2. Security
    - Enable RLS on all tables
    - Add permissive policies for authenticated users (hospital admin system)
    - All CRUD operations allowed for authenticated users

  3. Important Notes
    - Foreign keys use ON DELETE CASCADE for invoice_items when invoice is deleted
    - Foreign keys use ON DELETE RESTRICT for invoices when patient is deleted (preserve billing history)
    - Numeric types used for financial precision
    - Indexes added on frequently queried columns (patient_id, invoice_id)
*/

-- Patients table
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  age integer NOT NULL CHECK (age > 0 AND age < 150),
  gender text NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
  phone text NOT NULL,
  address text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('Consultation', 'Room', 'Lab', 'Imaging', 'Medicine')),
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  created_at timestamptz DEFAULT now()
);

-- Invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,
  subtotal numeric(12,2) DEFAULT 0,
  tax numeric(12,2) DEFAULT 0,
  discount numeric(12,2) DEFAULT 0,
  total numeric(12,2) DEFAULT 0,
  payment_status text DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Overdue')),
  created_at timestamptz DEFAULT now()
);

-- Invoice items table
CREATE TABLE IF NOT EXISTS invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  quantity integer DEFAULT 1 CHECK (quantity > 0),
  price numeric(10,2) NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_invoices_patient_id ON invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON invoices(created_at);

-- Enable RLS on all tables
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for patients
CREATE POLICY "Authenticated users can read patients"
  ON patients FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert patients"
  ON patients FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update patients"
  ON patients FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete patients"
  ON patients FOR DELETE TO authenticated USING (true);

-- RLS Policies for services
CREATE POLICY "Authenticated users can read services"
  ON services FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert services"
  ON services FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update services"
  ON services FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete services"
  ON services FOR DELETE TO authenticated USING (true);

-- RLS Policies for invoices
CREATE POLICY "Authenticated users can read invoices"
  ON invoices FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert invoices"
  ON invoices FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update invoices"
  ON invoices FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete invoices"
  ON invoices FOR DELETE TO authenticated USING (true);

-- RLS Policies for invoice_items
CREATE POLICY "Authenticated users can read invoice items"
  ON invoice_items FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert invoice items"
  ON invoice_items FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update invoice items"
  ON invoice_items FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete invoice items"
  ON invoice_items FOR DELETE TO authenticated USING (true);
