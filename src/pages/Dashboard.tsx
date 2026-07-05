import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  DollarSign,
  Clock,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { fetchDashboardStats, fetchRecentInvoices } from '../lib/api';

interface Stats {
  totalPatients: number;
  totalInvoices: number;
  totalRevenue: number;
  paidRevenue: number;
  pendingRevenue: number;
}

interface RecentInvoice {
  id: string;
  patient: { name: string };
  total: number;
  payment_status: string;
  created_at: string;
}

const statusColors: Record<string, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Overdue: 'bg-red-50 text-red-700 border-red-200',
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<RecentInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [s, r] = await Promise.all([fetchDashboardStats(), fetchRecentInvoices()]);
        setStats(s);
        setRecent(r);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-600 gap-2">
        <AlertCircle size={18} />
        <span>{error}</span>
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Patients',
      value: stats?.totalPatients ?? 0,
      icon: Users,
      color: 'bg-teal-50 text-teal-600',
      iconBg: 'bg-teal-100',
    },
    {
      label: 'Total Invoices',
      value: stats?.totalInvoices ?? 0,
      icon: FileText,
      color: 'bg-sky-50 text-sky-600',
      iconBg: 'bg-sky-100',
    },
    {
      label: 'Total Revenue',
      value: `Rs.${(stats?.totalRevenue ?? 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-600',
      iconBg: 'bg-emerald-100',
    },
    {
      label: 'Pending Revenue',
      value: `Rs.${(stats?.pendingRevenue ?? 0).toLocaleString()}`,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
      iconBg: 'bg-amber-100',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-stone-500 text-sm mt-1">Hospital billing overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className={`${card.color} rounded-xl p-5 border border-inherit`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium uppercase tracking-wider opacity-70">
                {card.label}
              </span>
              <div className={`w-8 h-8 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                <card.icon size={16} />
              </div>
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-stone-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
            <h2 className="text-sm font-semibold text-stone-900">Recent Invoices</h2>
            <Link
              to="/invoices"
              className="text-xs text-teal-600 hover:text-teal-700 font-medium"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {recent.length === 0 ? (
              <div className="px-5 py-8 text-center text-stone-400 text-sm">
                No invoices yet
              </div>
            ) : (
              recent.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-stone-800">
                      {inv.patient?.name ?? 'Unknown'}
                    </p>
                    <p className="text-xs text-stone-400">
                      {new Date(inv.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-stone-900">
                      Rs.{Number(inv.total).toLocaleString()}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        statusColors[inv.payment_status] ?? ''
                      }`}
                    >
                      {inv.payment_status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Revenue Summary */}
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <h2 className="text-sm font-semibold text-stone-900 mb-4">Revenue Summary</h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-stone-500">Paid</span>
                <span className="font-semibold text-emerald-600">
                  Rs.{Number(stats?.paidRevenue ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${stats?.totalRevenue ? (stats.paidRevenue / stats.totalRevenue) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-stone-500">Pending</span>
                <span className="font-semibold text-amber-600">
                  Rs.{Number(stats?.pendingRevenue ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${stats?.totalRevenue ? (stats.pendingRevenue / stats.totalRevenue) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
            <div className="pt-3 border-t border-stone-100">
              <div className="flex items-center justify-between">
                <span className="text-sm text-stone-500">Total</span>
                <span className="text-lg font-bold text-stone-900">
                  Rs.{Number(stats?.totalRevenue ?? 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 bg-teal-50 rounded-lg border border-teal-100">
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-teal-600" />
              <span className="text-xs font-medium text-teal-700">
                {stats?.totalRevenue
                  ? Math.round((stats.paidRevenue / stats.totalRevenue) * 100)
                  : 0}
                % collection rate
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
