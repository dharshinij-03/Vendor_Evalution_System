import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { paymentService } from '../services/paymentService';
import { agreementService } from '../services/agreementService';
import { Plus, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Payments = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    agreementId: '',
    amount: '',
    transactionId: '',
    paymentDate: '',
    paymentMethod: 'Bank Transfer',
    notes: ''
  });

  useEffect(() => {
    fetchPayments();
    if (user?.role === 'admin') {
      fetchSignedAgreements();
    }
  }, [user]);

  const fetchPayments = async () => {
    try {
      const response = await paymentService.getPayments();
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSignedAgreements = async () => {
    try {
      const response = await agreementService.getAgreements({ status: 'Signed' });
      setAgreements(response.data);
    } catch (error) {
      console.error('Error fetching agreements:', error);
    }
  };

  const handleCreatePayment = async (e) => {
    e.preventDefault();
    try {
      await paymentService.createPayment({
        ...formData,
        amount: Number(formData.amount),
        paymentDate: new Date(formData.paymentDate)
      });
      fetchPayments();
      setShowModal(false);
      setFormData({ agreementId: '', amount: '', transactionId: '', paymentDate: '', paymentMethod: 'Bank Transfer', notes: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating payment');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await paymentService.updatePayment(id, { status });
      fetchPayments();
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating payment');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'Processing':
        return 'bg-blue-100 text-blue-700';
      case 'Completed':
        return 'bg-green-100 text-green-700';
      case 'Failed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Payments</h1>
          <p className="text-muted-foreground">Manage payment transactions</p>
        </div>
        {user?.role === 'admin' && (
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Payment
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {payments.map((payment) => (
          <Card key={payment._id} className="shadow-lg">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">${payment.amount?.toLocaleString()}</CardTitle>
                  <CardDescription>{payment.vendorId?.companyName}</CardDescription>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                  {payment.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p className="text-sm"><span className="font-medium">Transaction ID:</span> {payment.transactionId || 'N/A'}</p>
                <p className="text-sm"><span className="font-medium">Method:</span> {payment.paymentMethod}</p>
                <p className="text-sm"><span className="font-medium">Date:</span> {new Date(payment.paymentDate).toLocaleDateString()}</p>
              </div>
              {user?.role === 'admin' && payment.status === 'Pending' && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleUpdateStatus(payment._id, 'Processing')} className="flex-1">
                    Mark Processing
                  </Button>
                  <Button size="sm" onClick={() => handleUpdateStatus(payment._id, 'Completed')} className="flex-1">
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    Complete
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl shadow-xl">
            <CardHeader>
              <CardTitle>Create Payment</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreatePayment} className="space-y-4">
                <div className="space-y-2">
                  <Label>Agreement *</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.agreementId}
                    onChange={(e) => setFormData({ ...formData, agreementId: e.target.value })}
                    required
                  >
                    <option value="">Select agreement</option>
                    {agreements.map((agreement) => (
                      <option key={agreement._id} value={agreement._id}>
                        {agreement.requirementId?.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Amount *</Label>
                    <Input
                      type="number"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Date *</Label>
                    <Input
                      type="date"
                      value={formData.paymentDate}
                      onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Transaction ID</Label>
                    <Input
                      value={formData.transactionId}
                      onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Method *</Label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={formData.paymentMethod}
                      onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                      required
                    >
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <textarea
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Create</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
