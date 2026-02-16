import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { vendorService } from '../services/vendorService';
import { requirementService } from '../services/requirementService';
import { vendorRequestService } from '../services/vendorRequestService';
import { proposalService } from '../services/proposalService';
import { agreementService } from '../services/agreementService';
import { paymentService } from '../services/paymentService';
import {
  Users,
  TrendingUp,
  AlertTriangle,
  Clock,
  FileText,
  Building2,
  ShoppingCart,
  FileCheck,
  CreditCard,
} from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [roleStats, setRoleStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user?.role]);

  const fetchDashboardData = async () => {
    try {
      const role = user?.role;

      if (role === 'admin' || role === 'manager') {
        const [vendorRes, vendorReqRes, agreementRes, paymentRes] = await Promise.all([
          vendorService.getVendorStats(),
          vendorRequestService.getVendorRequests().catch(() => ({ data: [] })),
          agreementService.getAgreements().catch(() => ({ data: [] })),
          paymentService.getPayments().catch(() => ({ data: [] })),
        ]);
        setStats(vendorRes.data);
        setRoleStats({
          vendorStats: vendorRes.data,
          vendorRequests: vendorReqRes.data || [],
          agreements: agreementRes.data || [],
          payments: paymentRes.data || [],
        });
      } else if (role === 'procurement') {
        const [reqRes, vendorReqRes, propRes] = await Promise.all([
          requirementService.getRequirements(),
          vendorRequestService.getVendorRequests(),
          proposalService.getProposals(),
        ]);
        setRoleStats({
          requirements: reqRes.data || [],
          vendorRequests: vendorReqRes.data || [],
          proposals: propRes.data || [],
        });
      } else if (role === 'vendor') {
        const [reqRes, propRes, agreeRes, payRes] = await Promise.all([
          requirementService.getRequirements(),
          proposalService.getProposals(),
          agreementService.getAgreements(),
          paymentService.getPayments(),
        ]);
        setRoleStats({
          requirements: reqRes.data || [],
          proposals: propRes.data || [],
          agreements: agreeRes.data || [],
          payments: payRes.data || [],
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High Risk':
        return 'text-red-600 bg-red-100';
      case 'Medium Risk':
        return 'text-yellow-600 bg-yellow-100';
      case 'Low Risk':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  // Admin / Manager Dashboard
  const renderAdminDashboard = () => {
    const rs = roleStats || {};
    const pendingApprovals =
      (rs.vendorRequests?.filter((r) => r.status === 'Waiting Admin Approval').length || 0) +
      (rs.vendorRequests?.filter((r) => r.status === 'Pending Approval').length || 0);
    const activeAgreements = rs.agreements?.filter((a) => ['Sent to Vendor', 'Accepted', 'Signed'].includes(a.status)).length || 0;
    const paymentsPending = rs.payments?.filter((p) => p.status === 'Pending' || p.status === 'Processing').length || 0;

    const statCards = [
      { title: 'Total Vendors', value: stats?.totalVendors || 0, icon: Users, color: 'text-indigo-600', bgColor: 'bg-indigo-100' },
      { title: 'Pending Approvals', value: pendingApprovals, icon: Building2, color: 'text-amber-600', bgColor: 'bg-amber-100' },
      { title: 'Active Agreements', value: activeAgreements, icon: FileCheck, color: 'text-green-600', bgColor: 'bg-green-100' },
      { title: 'Payments Pending', value: paymentsPending, icon: CreditCard, color: 'text-blue-600', bgColor: 'bg-blue-100' },
      { title: 'Average Score', value: stats?.averageScore || 0, icon: TrendingUp, color: 'text-violet-600', bgColor: 'bg-violet-100' },
      { title: 'High Risk Vendors', value: stats?.highRiskVendors || 0, icon: AlertTriangle, color: 'text-red-600', bgColor: 'bg-red-100' },
    ];

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="shadow-lg rounded-2xl hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <div className={`p-2 rounded-xl ${stat.bgColor}`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <Card className="shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>Recent Evaluations</CardTitle>
            <CardDescription>Latest vendor evaluations</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.recentEvaluations?.length > 0 ? (
              <div className="space-y-4">
                {stats.recentEvaluations.slice(0, 5).map((vendor) => (
                  <div
                    key={vendor._id}
                    className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-slate-100">
                        <Users className="w-5 h-5 text-slate-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{vendor.name}</h3>
                        <p className="text-sm text-muted-foreground">Score: {vendor.finalScore} / 100</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRiskColor(vendor.riskLevel)}`}>
                      {vendor.riskLevel}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No vendors evaluated yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </>
    );
  };

  // Procurement Dashboard
  const renderProcurementDashboard = () => {
    const rs = roleStats || {};
    const activeReqs = rs.requirements?.filter((r) => ['Draft', 'Submitted'].includes(r.status)).length || 0;
    const pendingVendorReqs = rs.vendorRequests?.filter((r) => r.status === 'Pending Approval').length || 0;
    const proposalsToReview = rs.proposals?.filter((p) => p.status === 'Submitted').length || 0;

    const statCards = [
      { title: 'Active Requirements', value: activeReqs, icon: FileText, path: '/requirements' },
      { title: 'Vendor Requests', value: pendingVendorReqs, icon: Building2, path: '/vendor-requests' },
      { title: 'Proposals to Review', value: proposalsToReview, icon: ShoppingCart, path: '/proposals' },
    ];

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link key={stat.title} to={stat.path}>
                <Card className="shadow-lg rounded-2xl hover:shadow-xl transition-all hover:border-indigo-200">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <div className="p-2 rounded-xl bg-indigo-100">
                      <Icon className="w-5 h-5 text-indigo-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stat.value}</div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
        <Card className="shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>Recent Proposals</CardTitle>
            <CardDescription>Latest vendor proposals</CardDescription>
          </CardHeader>
          <CardContent>
            {rs.proposals?.length > 0 ? (
              <div className="space-y-4">
                {rs.proposals.slice(0, 5).map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-slate-50"
                  >
                    <div>
                      <h3 className="font-semibold">{p.requirementId?.title}</h3>
                      <p className="text-sm text-muted-foreground">{p.vendorId?.companyName}</p>
                    </div>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-slate-100">{p.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">No proposals yet</div>
            )}
          </CardContent>
        </Card>
      </>
    );
  };

  // Vendor Dashboard
  const renderVendorDashboard = () => {
    const rs = roleStats || {};
    const approvedReqs = rs.requirements?.length || 0;
    const myProposals = rs.proposals?.length || 0;
    const signedAgreements = rs.agreements?.filter((a) => a.status === 'Signed').length || 0;
    const pendingPayments = rs.payments?.filter((p) => p.status !== 'Completed').length || 0;

    const statCards = [
      { title: 'Approved Requirements', value: approvedReqs, icon: FileText, path: '/requirements' },
      { title: 'My Proposals', value: myProposals, icon: ShoppingCart, path: '/proposals' },
      { title: 'Agreements Signed', value: signedAgreements, icon: FileCheck, path: '/agreements' },
      { title: 'Payments Pending', value: pendingPayments, icon: CreditCard, path: '/payments' },
    ];

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link key={stat.title} to={stat.path}>
                <Card className="shadow-lg rounded-2xl hover:shadow-xl transition-all hover:border-indigo-200">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <div className="p-2 rounded-xl bg-indigo-100">
                      <Icon className="w-5 h-5 text-indigo-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stat.value}</div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
        <Card className="shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>My Agreements</CardTitle>
            <CardDescription>Agreement status overview</CardDescription>
          </CardHeader>
          <CardContent>
            {rs.agreements?.length > 0 ? (
              <div className="space-y-4">
                {rs.agreements.slice(0, 5).map((a) => (
                  <div
                    key={a._id}
                    className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-slate-50"
                  >
                    <div>
                      <h3 className="font-semibold">{a.requirementId?.title}</h3>
                      <p className="text-sm text-muted-foreground">Validity: {a.validityPeriod} days</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        a.status === 'Signed' ? 'bg-green-100 text-green-700' : 'bg-slate-100'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">No agreements yet</div>
            )}
          </CardContent>
        </Card>
      </>
    );
  };

  const renderContent = () => {
    if (user?.role === 'admin' || user?.role === 'manager') return renderAdminDashboard();
    if (user?.role === 'procurement') return renderProcurementDashboard();
    if (user?.role === 'vendor') return renderVendorDashboard();
    return renderAdminDashboard();
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          {user?.role === 'vendor' ? 'Vendor' : user?.role === 'procurement' ? 'Procurement' : 'Admin'} Dashboard
        </h1>
        <p className="text-muted-foreground">
          {user?.role === 'vendor'
            ? 'Overview of your proposals and agreements'
            : user?.role === 'procurement'
            ? 'Active requirements and vendor reviews'
            : 'Overview of your vendor evaluation system'}
        </p>
      </div>
      {renderContent()}
    </div>
  );
};
