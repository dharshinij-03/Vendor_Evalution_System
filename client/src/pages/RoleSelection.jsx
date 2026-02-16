import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent } from '../components/ui/Card';
import { Shield, ShoppingCart, Users, Building2 } from 'lucide-react';

export const RoleSelection = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const roles = [
    {
      id: 'admin',
      name: 'Admin',
      description: 'Full system access and management',
      icon: Shield,
      color: 'from-indigo-600 to-indigo-700',
      hoverColor: 'hover:from-indigo-700 hover:to-indigo-800',
      path: '/login'
    },
    {
      id: 'procurement',
      name: 'Procurement',
      description: 'Manage requirements and vendor requests',
      icon: ShoppingCart,
      color: 'from-violet-600 to-violet-700',
      hoverColor: 'hover:from-violet-700 hover:to-violet-800',
      path: '/login'
    },
    {
      id: 'manager',
      name: 'Manager',
      description: 'View analytics and reports',
      icon: Users,
      color: 'from-indigo-500 to-indigo-600',
      hoverColor: 'hover:from-indigo-600 hover:to-indigo-700',
      path: '/login'
    },
    {
      id: 'vendor',
      name: 'Vendor',
      description: 'Submit proposals and manage agreements',
      icon: Building2,
      color: 'from-slate-600 to-slate-700',
      hoverColor: 'hover:from-slate-700 hover:to-slate-800',
      path: '/vendor/login'
    }
  ];

  const handleRoleSelect = (role) => {
    // Store selected role in localStorage
    localStorage.setItem('selectedRole', role.id);
    navigate(role.path);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-violet-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">VE</span>
            </div>
            <h1 className="text-4xl font-bold text-slate-900">Vendor Evaluation System</h1>
          </div>
          <p className="text-lg text-slate-600 mt-2">
            Select your role to continue
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card
                key={role.id}
                className={`cursor-pointer transition-all duration-300 transform hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-indigo-300`}
                onClick={() => handleRoleSelect(role)}
              >
                <CardContent className="p-6">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${role.color} ${role.hoverColor} flex items-center justify-center mb-4 shadow-lg transition-all duration-300`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    {role.name}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {role.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-sm text-slate-500">
          <p>Enterprise Vendor Management Platform</p>
        </div>
      </div>
    </div>
  );
};
