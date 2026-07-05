import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  FileText,
  Receipt,
  Menu,
  X,
  Activity,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../lib/auth';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patients', icon: Users, label: 'Patients' },
  { to: '/services', icon: Stethoscope, label: 'Services' },
  { to: '/invoices/create', icon: Receipt, label: 'Create Invoice' },
  { to: '/invoices', icon: FileText, label: 'Invoice History' },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const userEmail = user?.email ?? 'Admin';

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-stone-900 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-6 h-16 border-b border-stone-800">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
            <Activity size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-white text-sm font-bold tracking-wide">MedBill</h1>
            <p className="text-stone-500 text-[10px] tracking-wider uppercase">Hospital Billing</p>
          </div>
          <button
            className="ml-auto lg:hidden text-stone-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-teal-600/20 text-teal-400'
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-stone-800">
          <div className="bg-stone-800 rounded-lg px-4 py-3">
            <p className="text-stone-400 text-xs">Logged in as</p>
            <p className="text-stone-200 text-sm font-medium truncate">{userEmail}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="mt-3 flex items-center gap-2 w-full px-3 py-2 text-stone-400 hover:text-red-400 hover:bg-stone-800 rounded-lg text-sm transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-stone-200 flex items-center px-4 sm:px-6 gap-4 sticky top-0 z-20">
          <button
            className="lg:hidden text-stone-600 hover:text-stone-900"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <span className="text-xs text-stone-500 hidden sm:block">{userEmail}</span>
            <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">
                {userEmail.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
