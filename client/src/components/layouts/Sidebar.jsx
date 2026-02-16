import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  FileText,
  ShoppingCart,
  FileCheck,
  CreditCard,
  Building2,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();

  const getNavItems = () => {
    const baseItems = [
      { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'procurement', 'manager', 'vendor'] }
    ];

    if (user?.role === 'admin') {
      return [
        ...baseItems,
        { path: '/requirements', icon: FileText, label: 'Requirements', roles: ['admin'] },
        { path: '/vendor-requests', icon: Building2, label: 'Vendor Requests', roles: ['admin'] },
        { path: '/proposals', icon: ShoppingCart, label: 'Proposals', roles: ['admin'] },
        { path: '/agreements', icon: FileCheck, label: 'Agreements', roles: ['admin'] },
        { path: '/payments', icon: CreditCard, label: 'Payments', roles: ['admin'] },
        { path: '/vendors', icon: Users, label: 'Vendors', roles: ['admin'] },
        { path: '/analytics', icon: BarChart3, label: 'Analytics', roles: ['admin'] }
      ];
    }

    if (user?.role === 'procurement') {
      return [
        ...baseItems,
        { path: '/requirements', icon: FileText, label: 'Requirements', roles: ['procurement'] },
        { path: '/vendor-requests', icon: Building2, label: 'Vendor Requests', roles: ['procurement'] },
        { path: '/proposals', icon: ShoppingCart, label: 'Proposals', roles: ['procurement'] },
        { path: '/vendors', icon: Users, label: 'Vendors', roles: ['procurement'] }
      ];
    }

    if (user?.role === 'manager') {
      return [
        ...baseItems,
        { path: '/vendors', icon: Users, label: 'Vendors', roles: ['manager'] },
        { path: '/analytics', icon: BarChart3, label: 'Analytics', roles: ['manager'] }
      ];
    }

    if (user?.role === 'vendor') {
      return [
        ...baseItems,
        { path: '/requirements', icon: FileText, label: 'Requirements', roles: ['vendor'] },
        { path: '/proposals', icon: ShoppingCart, label: 'My Proposals', roles: ['vendor'] },
        { path: '/agreements', icon: FileCheck, label: 'Agreements', roles: ['vendor'] },
        { path: '/payments', icon: CreditCard, label: 'Payments', roles: ['vendor'] }
      ];
    }

    return baseItems;
  };

  const navItems = getNavItems().filter(item => item.roles.includes(user?.role));

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="h-screen w-64 bg-card border-r border-border flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">VE</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Vendor Eval</h1>
            <p className="text-xs text-slate-500">System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                isActive(item.path)
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
