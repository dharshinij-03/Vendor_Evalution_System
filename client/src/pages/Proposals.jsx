import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { proposalService } from '../services/proposalService';
import { requirementService } from '../services/requirementService';
import { Plus, CheckCircle2, XCircle, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Proposals = () => {
  const { user } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    requirementId: '',
    quotedAmount: '',
    deliveryTimeline: '',
    description: ''
  });

  useEffect(() => {
    fetchProposals();
    if (user?.role === 'vendor') {
      fetchRequirements();
    }
  }, [user]);

  const fetchProposals = async () => {
    try {
      const response = await proposalService.getProposals();
      setProposals(response.data);
    } catch (error) {
      console.error('Error fetching proposals:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRequirements = async () => {
    try {
      const response = await requirementService.getRequirements({ status: 'Admin Approved' });
      setRequirements(response.data);
    } catch (error) {
      console.error('Error fetching requirements:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await proposalService.createProposal({
        ...formData,
        quotedAmount: Number(formData.quotedAmount)
      });
      fetchProposals();
      setShowModal(false);
      setFormData({ requirementId: '', quotedAmount: '', deliveryTimeline: '', description: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating proposal');
    }
  };

  const handleReview = async (id, action, comments = '') => {
    try {
      await proposalService.reviewProposal(id, action, comments);
      fetchProposals();
    } catch (error) {
      alert(error.response?.data?.message || 'Error reviewing proposal');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Submitted':
        return 'bg-blue-100 text-blue-700';
      case 'Shortlisted':
        return 'bg-purple-100 text-purple-700';
      case 'Recommended':
        return 'bg-indigo-100 text-indigo-700';
      case 'Admin Approved':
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
          <h1 className="text-3xl font-bold mb-2">Proposals</h1>
          <p className="text-muted-foreground">
            {user?.role === 'vendor' ? 'Submit proposals for requirements' : 'Review vendor proposals'}
          </p>
        </div>
        {user?.role === 'vendor' && (
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Submit Proposal
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {proposals.map((proposal) => (
          <Card key={proposal._id} className="shadow-lg">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{proposal.requirementId?.title}</CardTitle>
                  <CardDescription>{proposal.vendorId?.companyName}</CardDescription>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(proposal.status)}`}>
                  {proposal.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p className="text-sm"><span className="font-medium">Quoted Amount:</span> ${proposal.quotedAmount?.toLocaleString()}</p>
                <p className="text-sm"><span className="font-medium">Timeline:</span> {proposal.deliveryTimeline}</p>
                <p className="text-sm text-muted-foreground line-clamp-2">{proposal.description}</p>
              </div>
              {user?.role === 'procurement' && proposal.status === 'Submitted' && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleReview(proposal._id, 'shortlist')} className="flex-1">
                    Shortlist
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleReview(proposal._id, 'recommend')} className="flex-1">
                    <Star className="w-4 h-4 mr-1" />
                    Recommend
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleReview(proposal._id, 'reject')}>
                    <XCircle className="w-4 h-4" />
                  </Button>
                </div>
              )}
              {user?.role === 'procurement' && proposal.status === 'Shortlisted' && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Next: recommend to Admin for final approval</p>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleReview(proposal._id, 'recommend')} className="flex-1">
                      <Star className="w-4 h-4 mr-1" />
                      Recommend to Admin
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleReview(proposal._id, 'reject')}>
                      <XCircle className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              )}
              {user?.role === 'admin' && proposal.status === 'Recommended' && (
                <Button size="sm" onClick={() => handleReview(proposal._id, 'approve')} className="w-full">
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Approve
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
              <CardTitle>Submit Proposal</CardTitle>
              <CardDescription>Create a proposal for a requirement</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Requirement *</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.requirementId}
                    onChange={(e) => setFormData({ ...formData, requirementId: e.target.value })}
                    required
                  >
                    <option value="">Select requirement</option>
                    {requirements.map((req) => (
                      <option key={req._id} value={req._id}>{req.title}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Quoted Amount *</Label>
                  <Input
                    type="number"
                    value={formData.quotedAmount}
                    onChange={(e) => setFormData({ ...formData, quotedAmount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Delivery Timeline *</Label>
                  <Input
                    value={formData.deliveryTimeline}
                    onChange={(e) => setFormData({ ...formData, deliveryTimeline: e.target.value })}
                    placeholder="e.g., 30 days"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description *</Label>
                  <textarea
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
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
