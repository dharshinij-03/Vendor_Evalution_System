import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { TrendingUp, Shield, BarChart3 } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-foreground">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-slate-900 p-12 flex-col justify-between text-white">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        </div>
        <div className="relative">
          <p className="text-sm font-semibold tracking-[0.25em] uppercase text-white/60">
            Vendor Evaluation System
          </p>
          <h1 className="mt-4 text-4xl xl:text-5xl font-bold leading-tight">
            Modern vendor
            <br />
            performance analytics
          </h1>
          <p className="mt-4 text-base xl:text-lg text-white/80 max-w-xl">
            Streamline your procurement decisions with KPI-based scoring, automated risk
            detection, and insightful performance dashboards.
          </p>
        </div>
        <div className="relative space-y-6 mt-8">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-white/15 shadow-sm backdrop-blur-sm">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Performance tracking</h3>
              <p className="text-sm text-white/80">
                Monitor vendor KPIs and SLA adherence in real-time.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-white/15 shadow-sm backdrop-blur-sm">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Risk assessment</h3>
              <p className="text-sm text-white/80">
                Automatically classify vendors into low, medium, and high risk tiers.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-white/15 shadow-sm backdrop-blur-sm">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Executive analytics</h3>
              <p className="text-sm text-white/80">
                Get a clear view of vendor rankings and portfolio health.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-10 sm:px-8 bg-gradient-to-br from-background via-slate-950 to-slate-900">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
          >
            ← Back to Role Selection
          </Link>
          <Card className="w-full border border-border/60 bg-card/95 shadow-2xl backdrop-blur">
            <CardHeader className="space-y-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">VE</span>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
                    Vendor Evaluation
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Secure access for Admin, Manager & Procurement
                  </p>
                </div>
              </div>
              <div>
                <CardTitle className="text-2xl font-semibold">Sign in</CardTitle>
                <CardDescription>
                  Enter your credentials to access the dashboard
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-2 pb-6">
              <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Work email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-muted-foreground">
                  Need access? Contact your system administrator.
                </p>
              </div>
              <div className="pt-1">
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Signing you in…' : 'Sign in'}
                </Button>
              </div>
              <div className="text-[11px] text-muted-foreground text-center pt-4 border-t border-border/60">
                <p className="font-semibold mb-1 tracking-wide uppercase text-[10px]">
                  Demo credentials
                </p>
                <p>Admin: admin@example.com / admin123</p>
                <p>Manager: manager@example.com / manager123</p>
                <p>Procurement: procurement@example.com / procurement123</p>
                <p>Vendor: vendor@example.com / vendor123</p>
              </div>
            </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
