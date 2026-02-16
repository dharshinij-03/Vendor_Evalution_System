import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { agreementService } from '../services/agreementService';
import { proposalService } from '../services/proposalService';
import { CheckCircle2, Send, FileSignature, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Agreements = () => {
  const { user } = useAuth();
  const [agreements, setAgreements] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showNegotiateModal, setShowNegotiateModal] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState(null);
  const [formData, setFormData] = useState({
    proposalId: '',
    termsAndConditions: '',
    paymentTerms: '',
    deliveryTerms: '',
    validityPeriod: ''
  });

  useEffect(() => {
    fetchAgreements();
    if (user?.role === 'admin') {
      fetchApprovedProposals();
    }
  }, [user]);

  const fetchAgreements = async () => {
    try {
      const response = await agreementService.getAgreements();
      setAgreements(response.data);
    } catch (error) {
      console.error('Error fetching agreements:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedProposals = async () => {
    try {
      const response = await proposalService.getProposals({ status: 'Admin Approved' });
      setProposals(response.data);
    } catch (error) {
      console.error('Error fetching proposals:', error);
    }
  };

  const handleCreateAgreement = async (e) => {
    e.preventDefault();
    try {
      await agreementService.createAgreement({
        ...formData,
        validityPeriod: Number(formData.validityPeriod)
      });
      fetchAgreements();
      setShowModal(false);
      setFormData({ proposalId: '', termsAndConditions: '', paymentTerms: '', deliveryTerms: '', validityPeriod: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating agreement');
    }
  };

  const handleSendAgreement = async (id) => {
    try {
      await agreementService.sendAgreement(id);
      fetchAgreements();
    } catch (error) {
      alert(error.response?.data?.message || 'Error sending agreement');
    }
  };

  const handleAcceptAgreement = async (id) => {
    const signatureName = prompt('Enter your name for signature:');
    if (signatureName) {
      try {
        await agreementService.acceptAgreement(id, signatureName);
        fetchAgreements();
      } catch (error) {
        alert(error.response?.data?.message || 'Error accepting agreement');
      }
    }
  };

  const handleSignAgreement = async (id) => {
    try {
      await agreementService.signAgreement(id);
      fetchAgreements();
    } catch (error) {
      alert(error.response?.data?.message || 'Error signing agreement');
    }
  };

  const handleNegotiate = async (e) => {
    e.preventDefault();
    const comment = e.target.comment.value;
    try {
      await agreementService.requestNegotiation(selectedAgreement._id, comment);
      fetchAgreements();
      setShowNegotiateModal(false);
      setSelectedAgreement(null);
    } catch (error) {
      alert(error.response?.data?.message || 'Error requesting negotiation');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Draft':
        return 'bg-slate-100 text-slate-700';
      case 'Sent to Vendor':
        return 'bg-blue-100 text-blue-700';
      case 'Negotiation Requested':
        return 'bg-yellow-100 text-yellow-700';
      case 'Accepted':
        return 'bg-purple-100 text-purple-700';
      case 'Signed':
        return 'bg-green-100 text-green-700';
      case 'Rejected':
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
          <h1 className="text-3xl font-bold mb-2">Agreements</h1>
          <p className="text-muted-foreground">Manage digital agreements</p>
        </div>
        {user?.role === 'admin' && (
          <Button onClick={() => setShowModal(true)}>
            Create Agreement
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agreements.map((agreement) => (
          <Card key={agreement._id} className="shadow-lg">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{agreement.requirementId?.title}</CardTitle>
                  <CardDescription>{agreement.vendorId?.companyName}</CardDescription>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(agreement.status)}`}>
                  {agreement.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p className="text-sm"><span className="font-medium">Validity:</span> {agreement.validityPeriod} days</p>
                {agreement.vendorSignature?.name && (
                  <p className="text-sm"><span className="font-medium">Signed by:</span> {agreement.vendorSignature.name}</p>
                )}
              </div>
              {user?.role === 'admin' && agreement.status === 'Draft' && (
                <Button size="sm" onClick={() => handleSendAgreement(agreement._id)} className="w-full">
                  <Send className="w-4 h-4 mr-1" />
                  Send to Vendor
                </Button>
              )}
              {user?.role === 'vendor' && agreement.status === 'Sent to Vendor' && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleAcceptAgreement(agreement._id)} className="flex-1">
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedAgreement(agreement);
                      setShowNegotiateModal(true);
                    }}
                    className="flex-1"
                  >
                    <MessageSquare className="w-4 h-4 mr-1" />
                    Negotiate
                  </Button>
                </div>
              )}
              {user?.role === 'vendor' && agreement.status === 'Accepted' && (
                <Button size="sm" onClick={() => handleSignAgreement(agreement._id)} className="w-full">
                  <FileSignature className="w-4 h-4 mr-1" />
                  Sign Agreement
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl shadow-xl">
            <CardHeader>
              <CardTitle>Create Agreement</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAgreement} className="space-y-4">
                <div className="space-y-2">
                  <Label>Proposal *</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.proposalId}
                    onChange={(e) => setFormData({ ...formData, proposalId: e.target.value })}
                    required
                  >
                    <option value="">Select proposal</option>
                    {proposals.map((prop) => (
                      <option key={prop._id} value={prop._id}>
                        {prop.requirementId?.title} - ${prop.quotedAmount}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Terms & Conditions *</Label>
                  <textarea
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.termsAndConditions}
                    onChange={(e) => setFormData({ ...formData, termsAndConditions: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Payment Terms *</Label>
                  <Input
                    value={formData.paymentTerms}
                    onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Delivery Terms *</Label>
                  <Input
                    value={formData.deliveryTerms}
                    onChange={(e) => setFormData({ ...formData, deliveryTerms: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Validity Period (days) *</Label>
                  <Input
                    type="number"
                    value={formData.validityPeriod}
                    onChange={(e) => setFormData({ ...formData, validityPeriod: e.target.value })}
                    required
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

      {showNegotiateModal && selectedAgreement && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl shadow-xl">
            <CardHeader>
              <CardTitle>Request Negotiation</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleNegotiate} className="space-y-4">
                <div className="space-y-2">
                  <Label>Comments *</Label>
                  <textarea
                    name="comment"
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setShowNegotiateModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Submit</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
